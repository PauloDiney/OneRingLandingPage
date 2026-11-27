import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Box3, Matrix4, Mesh, Raycaster, Vector2, Vector3, type Group, type Material, type MeshStandardMaterial } from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Bvh, useGLTF } from '@react-three/drei';
import { ATLAS_WIDTH, MAP_URL, RELIEF, type Vec3 } from '../../data/mapRegions';
import { trackProgress } from './mapProgress';
import { mapStore } from './mapStore';
import { seaMaterial, terrainMaterial } from './mapTerrain';

/*
 * The remodelled GLB carries its relief, albedo, forest canopy and monuments.
 * Older, untextured exports use the procedural materials and runtime miniatures.
 */

// Neither Draco nor meshopt is used, so neither decoder is ever fetched (drei's Draco default is a CDN).
const useAtlasModel = () => useGLTF(MAP_URL, false, false, trackProgress);
useGLTF.preload(MAP_URL, false, false, trackProgress);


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
};

type Props = {
  onReady: (fit: MapFit) => void;
  debug: boolean;
};

export const MapModel = forwardRef<Group, Props>(function MapModel({ onReady, debug }, ref) {
  const { scene } = useAtlasModel();
  const gl = useThree((state) => state.gl);
  const bakedAtlas = scene.userData.bakedAtlas === true;
  const [marker, setMarker] = useState<Vec3 | null>(null);
  const root = useRef<Group>(null);
  useImperativeHandle(ref, () => root.current!, []);
  // World → atlas space, for the terrain's colours: the land is moved and
  // scaled as it comes in, and the colours must not slide with it.
  const toAtlas = useMemo(() => new Matrix4(), []);
  useFrame(() => {
    if (!bakedAtlas && root.current) toAtlas.copy(root.current.matrixWorld).invert();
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
      if (!(o as Mesh).isMesh || o.userData.atlasRole === 'scenery') return;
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
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const isWater = mesh.userData.atlasRole === 'water';
      if (terrain && water) mesh.material = isWater ? water : terrain;
      const material = mesh.material as MeshStandardMaterial;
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

    return {
      scale: [scale, scale * relief, scale] as Vec3,
      position: [-center.x * scale, -y0 * scale * relief, -center.z * scale] as Vec3,
      info: { bakedAtlas, occluders: surfaces.map((current) => ({ current })), halfX: (size.x * scale) / 2, halfZ: (size.z * scale) / 2, top, groundAt },
    };
  }, [bakedAtlas, gl, scene, toAtlas]);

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
      {/* Accelerated raycasting: hotspot occlusion and debug picking stay cheap on 450k triangles. */}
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
