import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { MeshPhysicalMaterial, PMREMGenerator, type Material, type Texture, type WebGLRenderer } from 'three';
import { PX, forge, melt, type Sword, type SwordId } from './forge';
import { type Relief, andurilDevice, glamdringGuard, glamdringVine, hideWear, steelWear, stingVine } from './engraving';
import { workedMaterial } from './materials';
import { studioEnvironment } from './studio';

export type Armoury = Record<SwordId, { shape: Sword; blade: Material; hilt: Material; grip: Material }> & {
  cord: Material;
  gem: Material;
  /** The marks of use on anything hard, shared with the rest of the collection. */
  wear: Relief;
  /** What the objects reflect. */
  rooms: Record<'stone' | 'steel', Texture>;
};

/** Lets the page breathe: everything here is slow work, and somebody may be scrolling. */
const breathe = () => new Promise<void>((done) => setTimeout(done));

/** `compact`: fewer faces and smaller reliefs, for a phone. `keep` is told of everything that has to be thrown away later. */
async function equip(gl: WebGLRenderer, compact: boolean, keep: (dispose: () => void) => void): Promise<Armoury> {
  const fine = compact ? 0.6 : 1;
  const scale = compact ? 0.5 : 1;

  const developer = new PMREMGenerator(gl);
  const room = async (kind: 'stone' | 'steel') => {
    const target = studioEnvironment(developer, kind);
    keep(() => target.dispose());
    await breathe();
    return target.texture;
  };
  const cut = async (make: (gl: WebGLRenderer, size: number) => Relief, size: number) => {
    const made = make(gl, size);
    keep(() => made.target.dispose());
    await breathe();
    return made;
  };
  const shape = async (id: SwordId) => {
    const made = forge(id, fine);
    keep(() => melt(made));
    await breathe();
    return made;
  };
  const paint = <M extends Material>(material: M) => {
    keep(() => material.dispose());
    return material;
  };

  const rooms = { stone: await room('stone'), steel: await room('steel') };
  developer.dispose();
  const steel = await cut(steelWear, compact ? 512 : 1024);
  const hide = await cut(hideWear, compact ? 256 : 512);

  const bright = { color: '#d3d7dc', metalness: 1, roughness: 0.27, wear: steel, tile: 70, bite: 0.042, age: 0.42, dirt: '#37352f' };
  const dull = { ...bright, color: '#b4b7ba', roughness: 0.34, tile: 84, bite: 0.14, age: 0.75 };
  const horn = { metalness: 0, roughness: 0.58, wear: hide, tile: 100, bite: 0.36, age: 0.8, color: '#968c78', dirt: '#3d2c1d' };
  return {
    rooms,
    wear: steel,
    anduril: {
      shape: await shape('anduril'),
      blade: paint(workedMaterial({ ...bright, cut: await cut(andurilDevice, scale) })),
      hilt: paint(workedMaterial(dull)),
      grip: paint(workedMaterial({ ...horn, color: '#26262a', dirt: '#0b0908', roughness: 0.42, tile: 64, bite: 0.5 })),
    },
    sting: {
      shape: await shape('sting'),
      blade: paint(workedMaterial({ ...bright, cut: await cut(stingVine, scale), turnsBlue: true })),
      hilt: paint(workedMaterial(dull)),
      grip: paint(workedMaterial(horn)),
    },
    glamdring: {
      shape: await shape('glamdring'),
      blade: paint(workedMaterial({ ...bright, cut: await cut(glamdringVine, scale) })),
      hilt: paint(workedMaterial({ ...dull, cut: await cut(glamdringGuard, scale) })),
      grip: paint(workedMaterial(horn)),
    },
    cord: paint(workedMaterial({ ...dull, color: '#8a5f42', roughness: 0.38, dirt: '#1d120c', tile: 60 })),
    // A pale stone, lit by nothing but the room.
    gem: paint(
      new MeshPhysicalMaterial({
        color: '#8fa3b4',
        roughness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        ior: 1.9,
        envMapIntensity: 1.6,
      }),
    ),
  };
}

/** The rooms of light and the three swords, made once, a piece at a time. Null until all of it is there. */
export function useArmoury(compact: boolean): Armoury | null {
  const gl = useThree((three) => three.gl);
  const [armoury, setArmoury] = useState<Armoury | null>(null);
  useEffect(() => {
    const made: (() => void)[] = [];
    let gone = false;
    equip(gl, compact, (dispose) => (gone ? dispose() : made.push(dispose))).then((all) => {
      if (!gone) setArmoury(all);
    });
    return () => {
      gone = true;
      made.forEach((dispose) => dispose());
    };
  }, [gl, compact]);
  return armoury;
}

/** One sword, guard at the origin, point down. `all`: one material for every part, for a silhouette. */
export function SwordModel({ id, armoury, all }: { id: SwordId; armoury: Armoury; all?: { steel: Material; grip: Material } }) {
  const { shape, blade, hilt, grip } = armoury[id];
  return (
    <group scale={1 / PX}>
      <mesh geometry={shape.blade} material={all?.steel ?? blade} />
      <mesh geometry={shape.hilt} material={all?.steel ?? hilt} />
      <mesh geometry={shape.grip} material={all?.grip ?? grip} />
      {shape.cord && <mesh geometry={shape.cord} material={all?.steel ?? armoury.cord} />}
      {shape.gem && <mesh geometry={shape.gem} material={all?.steel ?? armoury.gem} />}
    </group>
  );
}
