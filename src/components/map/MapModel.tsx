import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Box3, Matrix4, Mesh, Raycaster, Vector2, Vector3, type Group, type Material, type MeshStandardMaterial } from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Bvh, useGLTF } from '@react-three/drei';
import { ATLAS_WIDTH, MAP_URL, RELIEF, type Vec3 } from '../../data/mapRegions';
import { trackProgress } from './mapProgress';
import { mapStore } from './mapStore';
import { seaMaterial, terrainMaterial } from './mapTerrain';
import { ambient, enhanceLand, withClouds } from './mapAmbient';
// Also replaces three.js's fog chunks (haze, the dissolving edge): imported before anything compiles.
import { mistMap } from './mapAtmosphere';
import { useGroundLayers } from './mapGroundLayers';
import { terrainLods, type TerrainLods } from './mapTerrainLod';

/*
 * The remodelled GLB carries its relief, albedo, forest canopy and monuments.
 * Older, untextured exports use the procedural materials and runtime miniatures.
 */

// Meshopt-compressed (scripts/optimize-map.mjs). Its decoder ships inside the
// bundle (three-stdlib); Draco is not used, so drei's Draco CDN is never fetched.
const useAtlasModel = () => useGLTF(MAP_URL, false, true, trackProgress);
useGLTF.preload(MAP_URL, false, true, trackProgress);

// Picking targets the land. Keep the BVH from reordering indices grouped by tree.
const skipForestRaycast = () => {};

/** The forests the GLB carries as 3D trees; the sprite trees replace them. */
const BAKED_FORESTS = new Set(['Mirkwood', 'Fangorn', 'Lothlorien', 'Old Forest']);

export type MapFit = {
  bakedAtlas: boolean;
  occluders: { current: Mesh }[];
  /** Half extents of the map in atlas space. */
  halfX: number;
  halfZ: number;
  /** Highest point of the terrain, in atlas space. */
  top: number;
  /** Height of the land (or sea) under a point, in atlas space. */
  groundAt: (x: number, z: number) => number;
  /**
   * Height of the land alone (under the water too), in atlas space, read
   * straight from the relief's regular grid: cheap enough for thousands of
   * calls. Only for a refined relief (scripts/refine-terrain.mjs).
   */
  heightAt: ((x: number, z: number) => number) | null;
  /** The water's surface, in atlas space. */
  waterLevel: number;
};

/**
 * The refined relief is a regular grid split into tiles: gather its vertices
 * back into one height field, and read it bilinearly.
 */
function gridHeights(surfaces: Mesh[], grid: [number, number], toAtlas: (v: Vector3) => Vector3) {
  const [gw, gh] = grid;
  const v = new Vector3();
  const land = surfaces.filter((m) => m.userData.atlasRole === 'land');
  const box = new Box3();
  const points: Vector3[] = [];
  for (const mesh of land) {
    const position = mesh.geometry.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      toAtlas(v);
      box.expandByPoint(v);
      points.push(v.clone());
    }
  }
  const heights = new Float32Array(gw * gh);
  const sx = (box.max.x - box.min.x) / (gw - 1);
  const sz = (box.max.z - box.min.z) / (gh - 1);
  for (const p of points) {
    const i = Math.round((p.x - box.min.x) / sx);
    const j = Math.round((p.z - box.min.z) / sz);
    if (i >= 0 && j >= 0 && i < gw && j < gh) heights[j * gw + i] = p.y;
  }
  return (x: number, z: number) => {
    const u = Math.min(gw - 1.001, Math.max(0, (x - box.min.x) / sx));
    const w = Math.min(gh - 1.001, Math.max(0, (z - box.min.z) / sz));
    const i = Math.floor(u);
    const j = Math.floor(w);
    const fu = u - i;
    const fw = w - j;
    const k = j * gw + i;
    return (heights[k] * (1 - fu) + heights[k + 1] * fu) * (1 - fw) + (heights[k + gw] * (1 - fu) + heights[k + gw + 1] * fu) * fw;
  };
}

type Props = {
  onReady: (fit: MapFit) => void;
  debug: boolean;
  compact: boolean;
};

export const MapModel = forwardRef<Group, Props>(function MapModel({ onReady, debug, compact }, ref) {
  const { scene } = useAtlasModel();
  const gl = useThree((state) => state.gl);
  const bakedAtlas = scene.userData.bakedAtlas === true;
  const groundLayers = useGroundLayers(bakedAtlas, compact, gl.capabilities.getMaxAnisotropy());
  const [marker, setMarker] = useState<Vec3 | null>(null);
  const root = useRef<Group>(null);
  useImperativeHandle(ref, () => root.current!, []);
  // World → atlas space, for the terrain's colours: the land is moved and
  // scaled as it comes in, and the colours must not slide with it.
  const toAtlas = useMemo(() => new Matrix4(), []);
  // Levels of detail for the relief: every tile at full detail until the
  // entrance has drawn the shadows (and a couple of frames after), then by distance.
  const readyFrames = useRef(0);
  useFrame(({ camera }) => {
    if (root.current) {
      toAtlas.copy(root.current.matrixWorld).invert();
      if (bakedAtlas) ambient.uniforms.uWorldToAtlas.value.copy(toAtlas);
    }
    const lods = scene.userData.terrainLods as TerrainLods | undefined;
    if (!lods) return;
    const ready = mapStore.get().phase === 'ready';
    readyFrames.current = ready ? readyFrames.current + 1 : 0;
    lods.update(camera, readyFrames.current < 3);
  });

  // Measure the model as it is, then derive the atlas transform from it:
  // nothing assumes the file has a sensible origin or scale.
  const fit = useMemo(() => {
    // Each mesh's role, read once from the file's own material names. Recorded
    // on the mesh because the materials are replaced below (and StrictMode runs
    // this twice in development, when the original names would already be gone).
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh && !mesh.userData.atlasRole) {
        mesh.userData.atlasRole = (mesh.material as Material).name === 'oceon' ? 'water' : 'land';
      }
    });
    scene.updateMatrixWorld(true);
    const land = new Box3();
    const sea = new Box3();
    const surfaces: Mesh[] = [];
    scene.traverse((o) => {
      // The relief's extra levels of detail are drawings of the same tiles: never measured, never hit.
      if (!(o as Mesh).isMesh || o.userData.atlasRole === 'scenery' || o.userData.atlasRole === 'land-lod') return;
      surfaces.push(o as Mesh);
      (o.userData.atlasRole === 'land' ? land : sea).expandByObject(o);
    });
    const box = land.clone().union(sea);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const scale = ATLAS_WIDTH / Math.max(size.x, size.z);
    const relief = bakedAtlas ? 1 : RELIEF;
    // Sea level is y = 0: the plains stand just above it, the peaks well above.
    const y0 = bakedAtlas ? 0 : sea.isEmpty() ? land.min.y : sea.max.y;
    const toAtlasY = (y: number) => (y - y0) * scale * relief;
    const top = toAtlasY(land.max.y);

    const terrain = bakedAtlas ? null : terrainMaterial(new Vector2(top * 0.04, top * 0.85), toAtlas);
    const water = bakedAtlas ? null : seaMaterial(toAtlas);
    const patchedLand = new Set<MeshStandardMaterial>();
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh || mesh.userData.atlasRole === 'land-lod') return;
      const perTree = mesh.userData.indicesPerTree;
      if (perTree && mesh.geometry.index) {
        mesh.raycast = skipForestRaycast;
        const total = mesh.geometry.index.count;
        mesh.geometry.setDrawRange(0, compact ? Math.ceil(total / perTree / 2) * perTree : total);
      }
      const isWater = mesh.userData.atlasRole === 'water';
      if (terrain && water) mesh.material = isWater ? water : terrain;
      // The great forests baked into the model as low-poly 3D trees are drawn
      // as pictures instead (mapTrees.ts, MapScenery.tsx).
      if (bakedAtlas && mesh.userData.atlasRole === 'scenery' && BAKED_FORESTS.has(mesh.name)) mesh.visible = false;
      const material = mesh.material as MeshStandardMaterial;
      if (groundLayers && mesh.userData.atlasRole === 'land' && !patchedLand.has(material)) {
        enhanceLand(material, groundLayers, compact);
        patchedLand.add(material);
      } else if (bakedAtlas && isWater && !material.userData.ambient) {
        material.userData.ambient = true;
        withClouds(material, 'water');
      }
      for (const texture of [material.map, material.normalMap]) {
        if (texture) texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      }
      mesh.castShadow = !isWater;
      mesh.receiveShadow = true;
    });

    // One ray straight down through the BVH: cheap enough to run every frame.
    const ray = new Raycaster();
    const down = new Vector3(0, -1, 0);
    const from = new Vector3();
    const groundAt = (x: number, z: number) => {
      ray.set(from.set(x, top + 10, z), down);
      const hit = ray.intersectObjects(surfaces, false)[0];
      return hit ? hit.point.y : 0;
    };

    const grid = scene.userData.refinedTerrain?.grid as [number, number] | undefined;
    // Once per loaded scene (StrictMode measures twice; the scene is shared).
    if (grid && bakedAtlas && !scene.userData.terrainLods) {
      scene.userData.terrainLods = terrainLods(surfaces.filter((m) => m.userData.atlasRole === 'land'));
    }
    const heightAt = grid
      ? gridHeights(surfaces, grid, (v) => v.set((v.x - center.x) * scale, toAtlasY(v.y), (v.z - center.z) * scale))
      : null;
    // Where the valley mist lies, measured once from the relief.
    if (heightAt && !ambient.uniforms.uMistMap.value) {
      const halfX = (size.x * scale) / 2;
      const halfZ = (size.z * scale) / 2;
      ambient.uniforms.uMistMap.value = mistMap(heightAt, halfX, halfZ);
      ambient.uniforms.uMistHalf.value.set(halfX, halfZ);
    }

    return {
      scale: [scale, scale * relief, scale] as Vec3,
      position: [-center.x * scale, -y0 * scale * relief, -center.z * scale] as Vec3,
      info: {
        bakedAtlas,
        occluders: surfaces.map((current) => ({ current })),
        halfX: (size.x * scale) / 2,
        halfZ: (size.z * scale) / 2,
        top,
        groundAt,
        heightAt,
        waterLevel: sea.isEmpty() ? 0 : toAtlasY(sea.max.y),
      },
    };
  }, [bakedAtlas, compact, gl, groundLayers, scene, toAtlas]);

  // A passive effect: by now every ref in the scene (the group the entrance
  // moves, the lights it brightens) is attached.
  useEffect(() => {
    onReady(fit.info);
    // Once: the fit never changes for a given file.
  }, [fit]);

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return; // a drag, not a click
    e.stopPropagation();
    const r = (n: number) => Number(n.toFixed(2));
    const p: Vec3 = [r(e.point.x), r(e.point.y), r(e.point.z)];
    if (e.nativeEvent.shiftKey) {
      // Shift+click: only what a place needs (its height comes from the terrain).
      console.info(`PLACE POSITION\nposition: [${p[0]}, ${p[2]}],`);
    } else {
      console.info(
        `Clicked terrain:\nx: ${p[0]}\ny: ${p[1]}\nz: ${p[2]}\n\nposition: [${p.join(', ')}],\n\nMapPlace position:\n[${p[0]}, ${p[2]}]`,
      );
    }
    setMarker(p);
    mapStore.set({ debugPoint: p });
  };

  return (
    <group ref={root}>
      {/* Accelerated raycasting: hotspot occlusion and debug picking stay cheap on 1.5M triangles. */}
      <Bvh firstHitOnly>
        <group scale={fit.scale} position={fit.position}>
          <primitive object={scene} onClick={debug ? onClick : undefined} />
        </group>
      </Bvh>
      {debug && marker && (
        <group position={marker}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.12, 6]} />
            <meshBasicMaterial color="#e8e7e3" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color="#e8e7e3" />
          </mesh>
        </group>
      )}
    </group>
  );
});
