import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  Box3,
  Color,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  Object3D,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { SPECIES, speciesFor, treeGeometry, treeMaterials } from './mapTrees';
import { sceneryGeometry, type Instance, type Scenery, type SceneryKind } from './mapVegetation';
import { swayingTrees, withClouds } from './mapAmbient';


/**
 * The scenery is cut into square blocks of the map. Each block is its own
 * pair of instanced meshes, so a block off screen is never drawn (three.js
 * culls it by its bounds), and a block far from the camera draws the simple
 * shapes, the close ones the detailed shapes.
 */
const BLOCK = 1.6;
/** Detailed silhouettes become useful closer in at the new tree and gravel sizes. */
const NEAR: Record<SceneryKind, number> = { broadleaf: 1.1, conifer: 1.1, rock: 0.65 };

type Props = {
  scenery: Scenery;
  shadows: boolean;
  /** Phones: the half-size tree atlas. */
  compact: boolean;
};

type Block = { items: (Instance & { kind?: 'broadleaf' | 'conifer' })[]; box: Box3 };

function blocksOf(items: Block['items']): Block[] {
  const blocks = new Map<string, Block>();
  for (const item of items) {
    const key = `${Math.floor(item.x / BLOCK)},${Math.floor(item.z / BLOCK)}`;
    let block = blocks.get(key);
    if (!block) blocks.set(key, (block = { items: [], box: new Box3() }));
    block.items.push(item);
    block.box.expandByPoint(new Vector3(item.x, item.y, item.z));
    // Room for a picture turned any way, or a crown swaying.
    block.box.expandByPoint(new Vector3(item.x - item.height * 0.6, item.y, item.z - item.height * 0.6));
    block.box.expandByPoint(new Vector3(item.x + item.height * 0.6, item.y + item.height * 1.2, item.z + item.height * 0.6));
  }
  return [...blocks.values()];
}

const placer = new Object3D();
const up = new Vector3(0, 1, 0);
function place(mesh: InstancedMesh, items: Instance[]) {
  items.forEach((item, i) => {
    placer.position.set(item.x, item.y, item.z);
    placer.quaternion.setFromUnitVectors(up, item.normal ?? up);
    placer.rotateY(item.turn);
    placer.scale.set(item.width, item.height, item.width);
    placer.updateMatrix();
    mesh.setMatrixAt(i, placer.matrix);
    mesh.setColorAt(i, item.tint);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.computeBoundingBox();
}

const eye = new Vector3();

/** One block of one kind: a detailed and a simple instanced mesh, one of them shown. */
function BlockMeshes({ block, near, far, material, kind, shadows }: { block: Block; near: BufferGeometry; far: BufferGeometry; material: Material; kind: SceneryKind; shadows: boolean }) {
  const nearRef = useRef<InstancedMesh>(null);
  const farRef = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (nearRef.current) place(nearRef.current, block.items);
    if (farRef.current) place(farRef.current, block.items);
  }, [block]);

  useFrame(({ camera }) => {
    const n = nearRef.current;
    const f = farRef.current;
    if (!n || !f) return;
    const close = block.box.distanceToPoint(eye.setFromMatrixPosition(camera.matrixWorld)) < NEAR[kind];
    n.visible = close;
    f.visible = !close;
  });

  const common = {
    castShadow: shadows && kind !== 'rock',
    receiveShadow: shadows,
    // Never a target for the pointer: the land underneath is.
    raycast: () => {},
  };
  return (
    <>
      <instancedMesh ref={nearRef} args={[near, material, block.items.length]} visible={false} {...common} />
      <instancedMesh ref={farRef} args={[far, material, block.items.length]} {...common} />
    </>
  );
}

/** One kind of scenery, block by block. */
function Layer({ kind, items, shadows }: { kind: SceneryKind; items: Instance[]; shadows: boolean }) {
  const near = useMemo(() => sceneryGeometry(kind, 'near'), [kind]);
  const far = useMemo(() => sceneryGeometry(kind, 'far'), [kind]);
  const material = useMemo(() => {
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: kind === 'rock' ? 0.95 : 0.85 });
    return kind === 'rock' ? withClouds(m, 'rock') : swayingTrees(m, kind);
  }, [kind]);
  const blocks = useMemo(() => blocksOf(items), [items]);

  useEffect(
    () => () => {
      near.dispose();
      far.dispose();
      material.dispose();
    },
    [near, far, material],
  );

  return (
    <>
      {blocks.map((block, i) => (
        <BlockMeshes key={i} block={block} near={near} far={far} material={material} kind={kind} shadows={shadows} />
      ))}
    </>
  );
}

/* ── Trees: pictures facing the camera (mapTrees.ts) ─────────────────── */

/** Every picture a little different: warmer, cooler, darker. */
const TREE_TINTS = ['#ffffff', '#f1f3e6', '#f6efdc', '#e6ece0', '#ddd8c8'].map((c) => new Color(c));
/** Side pictures are half as wide as they are tall. */
const SPRITE_ASPECT = 0.5;

/** One block of trees: one instanced mesh, the species and mirroring per instance. */
function TreeBlock({ block, material, depth, shadows }: { block: Block; material: Material; depth: Material; shadows: boolean }) {
  const ref = useRef<InstancedMesh>(null);
  const geometry = useMemo(() => {
    const g = treeGeometry();
    const sprite = new Float32Array(block.items.length * 2);
    block.items.forEach((item, i) => {
      const kind = item.kind ?? 'broadleaf';
      const species = speciesFor(kind, item.x, item.y, item.z, item.wood === 'lothlorien');
      sprite[i * 2] = SPECIES.indexOf(species);
      sprite[i * 2 + 1] = Math.sin(item.x * 913.1 + item.z * 377.7) > 0 ? 1 : 0;
    });
    g.setAttribute('aSprite', new InstancedBufferAttribute(sprite, 2));
    return g;
  }, [block]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    block.items.forEach((item, i) => {
      // No rotation: the shader turns each picture to the camera.
      const width = item.height * SPRITE_ASPECT * (0.85 + 0.3 * Math.abs(Math.sin(item.x * 51.7 + item.z * 13.3)));
      placer.position.set(item.x, item.y, item.z);
      placer.quaternion.identity();
      placer.scale.set(width, item.height * 1.15, width);
      placer.updateMatrix();
      mesh.setMatrixAt(i, placer.matrix);
      mesh.setColorAt(i, TREE_TINTS[Math.floor(Math.abs(Math.sin(item.x * 71.3 + item.z * 29.1)) * TREE_TINTS.length) % TREE_TINTS.length]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.computeBoundingBox();
  }, [block]);

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, block.items.length]}
      customDepthMaterial={depth}
      castShadow={shadows}
      receiveShadow={false}
      raycast={() => {}}
    />
  );
}

function TreeLayer({ items, shadows, compact }: { items: Instance[]; shadows: boolean; compact: boolean }) {
  const gl = useThree((s) => s.gl);
  const atlas = useLoader(TextureLoader, `${import.meta.env.BASE_URL}textures/trees/atlas${compact ? '_512' : ''}.webp`);
  const materials = useMemo(() => {
    atlas.colorSpace = SRGBColorSpace;
    atlas.minFilter = LinearMipmapLinearFilter;
    atlas.generateMipmaps = true;
    atlas.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    atlas.needsUpdate = true;
    return treeMaterials(atlas);
  }, [atlas, gl]);
  const blocks = useMemo(() => blocksOf(items), [items]);

  useEffect(
    () => () => {
      materials.color.dispose();
      materials.depth.dispose();
    },
    [materials],
  );

  return (
    <>
      {blocks.map((block, i) => (
        <TreeBlock key={i} block={block} material={materials.color} depth={materials.depth} shadows={shadows} />
      ))}
    </>
  );
}

/** The woods, groves and stones generated over the relief (mapVegetation.ts). */
export function MapScenery({ scenery, shadows, compact }: Props) {
  const trees = useMemo(
    () => [
      ...scenery.broadleaf.map((item) => ({ ...item, kind: 'broadleaf' as const })),
      ...scenery.conifer.map((item) => ({ ...item, kind: 'conifer' as const })),
    ],
    [scenery],
  );
  return (
    <group>
      {/* The atlas loads on its own: the land never waits for it. */}
      <Suspense fallback={null}>
        <TreeLayer items={trees} shadows={shadows} compact={compact} />
      </Suspense>
      <Layer kind="rock" items={scenery.rock} shadows={shadows} />
    </group>
  );
}
