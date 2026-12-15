import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Color,
  Group,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector3,
  type BufferGeometry,
  type DirectionalLight,
  type Material,
  type PerspectiveCamera,
} from 'three';
import { SHOT, stage, swordSet, type StageSet } from '../stage';
import { bandGeometry, phialGeometry, tableGeometry, wearTexture } from './studio';
import { SwordModel, useArmoury, type Armoury } from './Swords';
import { DARK, INSPECT, RING, STONE, SWORDS, blend, distance, fresh, pick } from './shots';
import { backdropMaterial, cold, depth, floorMaterial, goldMaterial, inStrip, palantirMaterial, strip, tableMaterial } from './materials';

/*
 * The studio: one canvas, six sets, one camera that only ever goes where
 * the story sends it. The scroll picks the set and the shot (../stage.ts);
 * here the camera and the light ease towards them. The canvas draws on
 * demand, and not at all while no set is on screen.
 */

const DEG = Math.PI / 180;

/** Seconds one silhouette has to itself at the door. */
const PASS = 7.5;

/** How far Sting leans on a narrow screen, in radians from upright. */
const LEAN = 0.4;

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Props = {
  compact: boolean;
  /** Reduced motion: no travelling and no clock. Shots change through black. */
  still: boolean;
  onReady: (invalidate: () => void) => void;
  onFail: () => void;
};

/* ── The door's silhouettes ──────────────────────────────────────────── */

function Silhouettes({ refs, compact, armoury }: { refs: { current: (Group | null)[] }; compact: boolean; armoury: Armoury }) {
  const kit = useMemo(() => {
    const steel = inStrip(new MeshStandardMaterial({ color: '#aeb4ba', metalness: 1, roughness: 0.24, vertexColors: true }));
    const leather = inStrip(new MeshStandardMaterial({ color: '#1c1815', roughness: 0.6 }));
    const gold = inStrip(new MeshStandardMaterial({ color: '#d79c48', metalness: 1, roughness: 0.2 }));
    const dark = inStrip(new MeshPhysicalMaterial({ color: '#060708', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05 }));
    const glass = inStrip(
      new MeshPhysicalMaterial({ color: '#131a1e', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8 }),
    );
    const turns = compact ? 64 : 128;
    const shapes = {
      band: bandGeometry(turns),
      phial: phialGeometry(turns),
    };
    return { steel, leather, gold, dark, glass, shapes };
  }, [compact]);

  useEffect(
    () => () => {
      [kit.steel, kit.leather, kit.gold, kit.dark, kit.glass].forEach((m: Material) => m.dispose());
      Object.values(kit.shapes).forEach((g: BufferGeometry) => g.dispose());
    },
    [kit],
  );

  const { steel, leather, gold, dark, glass, shapes } = kit;
  const set = (i: number) => (group: Group | null) => {
    refs.current[i] = group;
  };

  return (
    <>
      <group ref={set(0)} visible={false}>
        <group position={[0, 1.5, 0]} rotation={[0, 0.5, 0]} scale={0.95}>
          <SwordModel id="anduril" armoury={armoury} all={{ steel, grip: leather }} />
        </group>
      </group>
      <group ref={set(1)} visible={false}>
        <mesh geometry={shapes.band} material={gold} rotation={[1.15, 0, 0.35]} scale={1.5} />
      </group>
      <group ref={set(2)} visible={false}>
        <mesh material={dark} scale={1.75}>
          <sphereGeometry args={[1, 64, 48]} />
        </mesh>
      </group>
      <group ref={set(3)} visible={false}>
        <group rotation={[0, 0, 1.86]} position={[-1.2, -0.3, 0]} scale={0.9}>
          <SwordModel id="sting" armoury={armoury} all={{ steel, grip: leather }} />
        </group>
      </group>
      <group ref={set(4)} visible={false}>
        <mesh geometry={shapes.phial} material={glass} position={[0, -1.75, 0]} scale={1.45} />
      </group>
    </>
  );
}

/* ── The studio ──────────────────────────────────────────────────────── */

function Studio(props: Omit<Props, 'onFail'>) {
  const armoury = useArmoury(props.compact);
  return armoury && <Set {...props} armoury={armoury} />;
}

function Set({ compact, still, onReady, armoury }: Omit<Props, 'onFail'> & { armoury: Armoury }) {
  const { gl, scene, camera, size, invalidate, setDpr } = useThree();
  const silhouettes = useRef<(Group | null)[]>([]);
  const sets = {
    dark: useRef<Group>(null),
    ring: useRef<Group>(null),
    stone: useRef<Group>(null),
    anduril: useRef<Group>(null),
    sting: useRef<Group>(null),
    glamdring: useRef<Group>(null),
  };
  const ready = useRef(false);
  const band = useRef<Group>(null);
  const key = useRef<DirectionalLight>(null);
  const lamp = useRef<DirectionalLight>(null);

  const kit = useMemo(() => {
    const wear = wearTexture(compact ? 256 : 512);
    const skin = wear.clone();
    skin.repeat.set(7, 3.5);
    const floorWear = wear.clone();
    floorWear.repeat.set(16, 16);
    const backdrop = backdropMaterial();
    return {
      textures: [wear, skin, floorWear],
      backdrop,
      stone: palantirMaterial(skin, compact ? 6 : 10),
      table: tableMaterial(armoury.wear),
      floor: floorMaterial(floorWear),
      gold: goldMaterial(armoury.wear),
      tableShape: tableGeometry(compact ? 72 : 144),
      bandShape: bandGeometry(compact ? 96 : 192),
    };
  }, [compact, armoury]);

  useEffect(
    () => () => {
      kit.textures.forEach((t) => t.dispose());
      [kit.backdrop.material, kit.stone, kit.table, kit.floor, kit.gold].forEach((m) => m.dispose());
      kit.tableShape.dispose();
      kit.bandShape.dispose();
    },
    [kit],
  );

  // The room of lights: never drawn, only reflected.
  useLayoutEffect(() => {
    // Only the Ring casts a shadow worth drawing: asked for while its set is on.
    gl.shadowMap.autoUpdate = false;
    scene.environment = armoury.rooms.stone;
    // Every material compiled before anything is shown, so no set stalls on its first frame.
    let gone = false;
    gl.compileAsync(scene, camera).then(() => {
      if (gone) return;
      ready.current = true;
      onReady(invalidate);
      invalidate();
    });
    return () => {
      gone = true;
      ready.current = false;
      scene.environment = null;
    };
  }, [gl, scene, camera, invalidate, onReady, armoury]);

  const live = useRef({
    set: null as StageSet | null,
    pose: fresh(DARK),
    goal: fresh(DARK),
    level: 0,
    tilt: [0, 0] as [number, number],
    along: 0,
    shot: -1,
    time: 0,
    timer: 0,
    /** Slow frames in a row: first the resolution drops, then the clock stops. */
    slow: 0,
    strain: 0,
  });

  useEffect(() => {
    const now = live.current;
    return () => window.clearTimeout(now.timer);
  }, []);

  useFrame((_, delta) => {
    if (!ready.current) return;
    const now = live.current;
    const dt = Math.min(delta, 0.05);
    const want = stage.set;
    const portrait = size.width / size.height < 1;
    window.clearTimeout(now.timer);

    // Another set, or (with reduced motion) another shot: through black.
    const shotAt = still ? Math.round(stage.shot) : stage.shot;
    const cut =
      want !== null && (want !== now.set || (still && want !== 'dark' && want !== 'ring' && shotAt !== now.shot && !stage.inspect.on));
    if (cut) {
      now.level = now.set === null ? 0 : now.level * Math.exp(-dt * 11);
      if (now.level < 0.03) {
        now.set = want;
        now.shot = shotAt;
        now.pose.dist = 0; // jump, do not travel
      }
    } else now.level = mix(now.level, 1, 1 - Math.exp(-dt * (now.set === 'dark' ? 1.1 : 3)));

    const set = now.set;
    if (!set) return;
    for (const id of Object.keys(sets) as StageSet[]) if (sets[id].current) sets[id].current.visible = id === set;
    const sword = swordSet(set);

    const ambient = !still && now.strain < 2;
    if (ambient) now.time += dt;
    const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-dt * rate));
    now.along = mix(now.along, stage.along, cut ? 0 : ease(5));

    // ── The shot asked for ─────────────────────────────────────────────
    const goal = now.goal;
    if (set === 'stone') {
      if (stage.inspect.on) {
        blend(goal, INSPECT, INSPECT, 0);
        goal.az += stage.inspect.az;
        goal.el += stage.inspect.el;
      } else {
        const at = Math.min(STONE.length - 1, Math.max(0, still ? now.shot : stage.shot));
        pick(goal, STONE, at);
      }
      // A phone's frame is narrow: step back, and stand the object above the words.
      if (portrait && goal.dist > 2.6) {
        goal.dist *= Math.min(1.9, Math.pow(size.height / size.width, 0.72));
        goal.at = [0, stage.inspect.on ? 0 : stage.shot >= SHOT.origin - 0.5 ? 0.24 : 0.17];
      }
    } else if (sword) {
      const shots = SWORDS[sword];
      const at = still ? shots.length - 1 : stage.shot;
      pick(goal, shots, at);
      if (portrait) {
        // Narrow: the close looks step back, and the whole sword stands in the middle.
        const whole = Math.min(1, Math.max(0, at - (shots.length - 3)));
        goal.dist *= mix(1.5, sword === 'sting' ? 1.62 : 1.12, whole);
        goal.at = [0, 0];
        // A blade that lies across the page leans here instead, and the camera follows it down.
        if (sword === 'sting') [goal.x, goal.y] = [goal.x * Math.sin(LEAN), -goal.x * Math.cos(LEAN)];
      }
    } else if (set === 'ring') {
      blend(goal, RING, RING, 0);
      goal.el = mix(19, 13, now.along);
      goal.dist = mix(8.6, 7.2, now.along) * (portrait ? 1.35 : 1);
      if (portrait) goal.at = [0.08, 0.22];
    } else {
      blend(goal, DARK, DARK, 0);
      goal.dist = mix(8, 9.5, now.along) * (portrait ? 1.35 : 1);
    }

    const pose = now.pose;
    if (pose.dist === 0) blend(pose, goal, goal, 0);
    else blend(pose, pose, goal, ease(stage.inspect.on ? 7 : 3.4));

    // The cursor leans the view by three degrees at most.
    const lean = !still && !stage.inspect.on && set !== 'dark';
    now.tilt[0] = mix(now.tilt[0], lean ? stage.pointer.x * 3 : 0, ease(2.2));
    now.tilt[1] = mix(now.tilt[1], lean ? stage.pointer.y * 1.6 : 0, ease(2.2));

    // ── Camera ─────────────────────────────────────────────────────────
    const lens = camera as PerspectiveCamera;
    const az = (pose.az + now.tilt[0]) * DEG;
    const el = (pose.el + now.tilt[1]) * DEG;
    lens.position.set(
      pose.x + pose.dist * Math.cos(el) * Math.sin(az),
      pose.y + pose.dist * Math.sin(el),
      pose.dist * Math.cos(el) * Math.cos(az),
    );
    const right = RIGHT.set(Math.cos(az), 0, -Math.sin(az));
    const up = UP.set(-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az));
    lens.lookAt(LOOK.set(pose.x, pose.y, 0).addScaledVector(right, pose.aim[0]).addScaledVector(up, pose.aim[1]));
    lens.fov = pose.fov;
    lens.setViewOffset(size.width, size.height, -pose.at[0] * size.width, (pose.at[1] + stage.lift) * size.height, size.width, size.height);

    // ── Light ──────────────────────────────────────────────────────────
    gl.toneMappingExposure = pose.exposure * now.level;
    scene.environmentRotation.y = pose.light;
    const sun = key.current!;
    const { uniforms } = kit.backdrop;
    lamp.current!.intensity = sword ? 2 : 0;
    const room = armoury.rooms[sword ? 'steel' : 'stone'];
    if (scene.environment !== room) scene.environment = room;
    depth.uInner.value = pose.inner;
    depth.uTime.value = now.time;

    if (set === 'ring') {
      // The sun goes down behind the Ring, and the shadow crosses the page.
      const height = mix(38, 8.5, smooth(now.along)) * DEG;
      sun.position.set(Math.cos(height) * 5.6, Math.sin(height) * 8, -Math.cos(height) * 6.2);
      sun.intensity = mix(2.2, 5.2, now.along);
      sun.color.set('#ffe4c4');
      scene.environmentIntensity = 0.62;
      gl.shadowMap.needsUpdate = true;
      if (band.current) band.current.rotation.y = mix(-0.5, -0.2, now.along);
      uniforms.uStrength.value = 0;
    } else if (sword) {
      sun.intensity = 0;
      scene.environmentIntensity = 1;
      uniforms.uStrength.value = 0;
      // Sting: for a moment in the middle of its page, there are Orcs near.
      const near = sword === 'sting' && !still ? now.along : 0;
      cold.uCold.value =
        smooth(Math.min(1, Math.max(0, (near - 0.22) / 0.18))) * (1 - smooth(Math.min(1, Math.max(0, (near - 0.62) / 0.2))));
      if (sword === 'sting' && sets.sting.current) sets.sting.current.rotation.z = portrait ? LEAN : Math.PI / 2;
    } else if (set === 'stone') {
      // Polished stone is lit by what it reflects, and so is the table.
      sun.intensity = 0;
      scene.environmentIntensity = 1;
      uniforms.uGlow.value.set('#4b5f70');
      uniforms.uStrength.value = pose.sea * 0.9;
    } else {
      sun.intensity = 0;
      scene.environmentIntensity = 1;
      uniforms.uStrength.value = 0;
      // One silhouette at a time; the strip crosses it once and it is gone.
      const pass = still ? 1.35 : now.time / PASS;
      const current = Math.floor(pass) % silhouettes.current.length;
      const across = pass % 1;
      silhouettes.current.forEach((group, i) => {
        if (!group) return;
        group.visible = i === current;
        group.rotation.y = mix(-0.42, 0.42, across);
      });
      strip.uStrip.value.set(mix(0.2, 0.8, across), mix(portrait ? 0.13 : 0.075, 0.24, now.along), 1.5 * Math.sin(Math.PI * across));
      gl.getDrawingBufferSize(strip.uRes.value);
      scene.environmentRotation.y = mix(0.7, -0.5, across);
    }

    // ── Another frame? ─────────────────────────────────────────────────
    const moving =
      cut ||
      now.level < 0.995 ||
      Math.abs(now.along - stage.along) > 0.0008 ||
      distance(pose, goal) > 0.004 ||
      Math.abs(now.tilt[0] - (lean ? stage.pointer.x * 3 : 0)) > 0.01;
    if (stage.set === null) return;
    if (moving) {
      // A machine that cannot keep up gets fewer pixels, then a still object.
      now.slow = delta > 1 / 26 && delta < 0.3 ? now.slow + 1 : Math.max(0, now.slow - 1);
      if (now.slow > 40 && now.strain < 2) {
        now.slow = 0;
        now.strain++;
        if (now.strain === 1) setDpr(1);
      }
      invalidate();
    } else if (ambient && (set === 'dark' || pose.inner > 0.05)) now.timer = window.setTimeout(invalidate, 1000 / 30);
  });

  return (
    <>
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 8, 24]} />
      {/* The swords' lamp: high on the left, for the hide and the engraving. It casts no shadow. */}
      <directionalLight ref={lamp} position={[-4.5, 4, 5]} color="#e8eef5" intensity={0} />
      <directionalLight
        ref={key}
        castShadow
        shadow-mapSize={compact ? [512, 512] : [1024, 1024]}
        shadow-camera-left={-2.9}
        shadow-camera-right={2.9}
        shadow-camera-top={2.9}
        shadow-camera-bottom={-2.9}
        shadow-camera-near={0.5}
        shadow-camera-far={34}
        shadow-normalBias={0.02}
        shadow-radius={2.4}
      />

      <mesh material={kit.backdrop.material} frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[60, 48, 32]} />
      </mesh>

      <group ref={sets.dark} visible={false}>
        <Silhouettes refs={silhouettes} compact={compact} armoury={armoury} />
      </group>

      {(['anduril', 'sting', 'glamdring'] as const).map((id) => (
        <group key={id} ref={sets[id]} visible={false}>
          <SwordModel id={id} armoury={armoury} />
        </group>
      ))}

      <group ref={sets.ring} visible={false}>
        <group ref={band} position={[0, 0.517, 0]}>
          <mesh geometry={kit.bandShape} material={kit.gold} rotation={[Math.PI / 2, 0, 0]} scale={0.5} castShadow receiveShadow />
        </group>
        <mesh material={kit.floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
        </mesh>
      </group>

      <group ref={sets.stone} visible={false}>
        <mesh material={kit.stone}>
          <sphereGeometry args={[1, 128, 96]} />
        </mesh>
        <mesh geometry={kit.tableShape} material={kit.table} position={[0, -0.785, 0]} />
      </group>
    </>
  );
}

const RIGHT = new Vector3();
const UP = new Vector3();
const LOOK = new Vector3();

export default function ArtifactScene({ compact, still, onReady, onFail }: Props) {
  return (
    <Canvas
      className="ar-stage__canvas"
      frameloop="demand"
      dpr={[1, compact ? 1.25 : 1.5]}
      shadows="percentage"
      camera={{ fov: 30, near: 0.04, far: 130, position: [0, 0, 8] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(new Color('#050505'));
        // Reading every program's log back is slow, and on Windows it repeats harmless notes.
        gl.debug.checkShaderErrors = import.meta.env.DEV;
        gl.domElement.addEventListener('webglcontextlost', onFail, { once: true });
        if (import.meta.env.DEV) Object.assign(window, { __studio: { gl, stage } });
      }}
    >
      <Studio compact={compact} still={still} onReady={onReady} />
    </Canvas>
  );
}
