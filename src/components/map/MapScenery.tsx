import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Box3, InstancedMesh, MeshStandardMaterial, Object3D, Vector3, type BufferGeometry, type Material } from 'three';
import { useFrame } from '@react-three/fiber';
import { sceneryGeometry, type Instance, type Scenery, type SceneryKind } from './mapVegetation';
import { swayingTrees, withClouds } from './mapAmbient';

const KINDS: SceneryKind[] = ['broadleaf', 'conifer', 'rock'];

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
};

type Block = { items: Instance[]; box: Box3 };

function blocksOf(items: Instance[]): Block[] {
  const blocks = new Map<string, Block>();
  for (const item of items) {
    const key = `${Math.floor(item.x / BLOCK)},${Math.floor(item.z / BLOCK)}`;
    let block = blocks.get(key);
    if (!block) blocks.set(key, (block = { items: [], box: new Box3() }));
    block.items.push(item);
    block.box.expandByPoint(new Vector3(item.x, item.y, item.z));
    block.box.expandByPoint(new Vector3(item.x, item.y + item.height, item.z));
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

/** The woods, groves and stones generated over the relief (mapVegetation.ts). */
export function MapScenery({ scenery, shadows }: Props) {
  return (
    <group>
      {KINDS.map((kind) => (
        <Layer key={kind} kind={kind} items={scenery[kind]} shadows={shadows} />
      ))}
    </group>
  );
}
