import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Box3, Vector3, type DirectionalLight, type Fog, type Group, type HemisphereLight, type Mesh, type MeshStandardMaterial, type PerspectiveCamera } from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/media';
import { MAP_REGIONS } from '../../data/mapRegions';
import { MAP_PLACES } from '../../data/mapPlaces';
import { MapModel, type MapFit } from './MapModel';
import { MapHotspot } from './MapHotspot';
import { MapPlaces } from './MapPlaces';
import { MapLandmarks } from './MapLandmarks';
import { buildLandmarks } from './mapMiniatures';
import { MapScenery } from './MapScenery';
import { buildScenery, type Scenery } from './mapVegetation';
import { ambient, driftWater } from './mapAmbient';
import { fitOverview, mapCamera } from './mapCamera';
import { mapStore } from './mapStore';
import { LIGHT, fitShadow, skyEnvironment } from './mapLighting';

/* The light is set in mapLighting.ts: a low, warm sun from the west-south-west,
   the open sky, a rim from behind the mountains and a reflected sky. */
const KEY = LIGHT.sun;
const FILL = LIGHT.fill;
const SKY = LIGHT.sky;
const RIM = LIGHT.rim;
const EXPOSURE = LIGHT.exposure;
const FOV = 30;

/** Frames per second of the ambient motion (clouds, wind, water): enough for slow things. */
const AMBIENT_FPS = 24;

/**
 * The atlas's clock: while it runs, the clouds drift, the trees sway and the
 * water moves. The canvas only draws on demand, so this asks for a frame at
 * a gentle rate. Off on phones and with reduced motion: the map stays still.
 *
 * It also watches what it costs. If the frames come much slower than asked
 * for, the machine is struggling: first the canvas drops to one pixel per
 * CSS pixel, then, if that is not enough, the clock stops and the map stays
 * still (everything else as it was).
 */
const STRAIN = { slowerThanMs: 1000 / 14, windowMs: 2500, settleMs: 2000 };

function Ambient({ enabled }: { enabled: boolean }) {
  const { scene, invalidate } = useThree();
  const setDpr = useThree((s) => s.setDpr);
  useEffect(() => {
    if (!enabled) return;
    let water: MeshStandardMaterial | null = null;
    scene.traverse((o) => {
      if ((o as Mesh).isMesh && o.userData.atlasRole === 'water') water = (o as Mesh).material as MeshStandardMaterial;
    });
    let frame = 0;
    let last = 0;
    let strain = 0;
    let watchFrom = performance.now() + STRAIN.settleMs;
    const gaps: number[] = [];
    const start = performance.now();
    const tick = (now: number) => {
      const gap = now - last;
      if (gap < 1000 / AMBIENT_FPS) {
        frame = requestAnimationFrame(tick);
        return;
      }
      // The entrance is heavy on purpose (it draws the shadows): judge only after it.
      if (mapStore.get().phase !== 'ready') watchFrom = now + STRAIN.settleMs;
      if (last && now > watchFrom) {
        gaps.push(gap);
        if (gaps.length * (1000 / AMBIENT_FPS) > STRAIN.windowMs) {
          const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
          gaps.length = 0;
          if (mean > STRAIN.slowerThanMs) {
            strain++;
            watchFrom = now + STRAIN.settleMs;
            if (strain === 1) setDpr(1);
            else return; // still too slow: the map stays still from here on
          }
        }
      }
      last = now;
      frame = requestAnimationFrame(tick);
      const t = (now - start) / 1000;
      ambient.uniforms.uTime.value = t;
      driftWater((water as MeshStandardMaterial | null)?.normalMap ?? null, t);
      invalidate();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [enabled, scene, invalidate, setDpr]);
  return null;
}

type SceneProps = { shadows: boolean; debug: boolean; compact: boolean };

/** Every place and region keeps a clearing: no tree grows through a city. */
const CLEARINGS: [number, number][] = [
  ...MAP_PLACES.map((p) => p.position),
  ...MAP_REGIONS.map((r) => [r.position[0], r.position[2]] as [number, number]),
];

function Scene({ shadows, debug, compact }: SceneProps) {
  const { camera, gl, scene, size, invalidate } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const world = useRef<Group>(null);
  const model = useRef<Group>(null);
  const key = useRef<DirectionalLight>(null);
  const fill = useRef<DirectionalLight>(null);
  const rim = useRef<DirectionalLight>(null);
  const sky = useRef<HemisphereLight>(null);
  const fog = useRef<Fog>(null);
  const fit = useRef<MapFit | null>(null);
  const [occluders, setOccluders] = useState<MapFit['occluders']>([]);
  const [landmarks, setLandmarks] = useState<ReturnType<typeof buildLandmarks> | null>(null);
  const [scenery, setScenery] = useState<Scenery | null>(null);
  const [alive] = useState(() => !compact && !prefersReducedMotion());

  // Dev-only: the renderer on the console handle, to read `__atlas.gl.info.render`.
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign((window as unknown as { __atlas?: object }).__atlas ?? {}, { gl });
  }, [gl]);

  // The sky the materials reflect (never drawn: the background stays ink).
  useEffect(() => {
    const environment = skyEnvironment(gl);
    scene.environment = environment;
    scene.environmentIntensity = LIGHT.environment;
    invalidate();
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [gl, scene, invalidate]);

  useLayoutEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.enabled = false; // the entrance hands control over when it ends
    mapCamera.attach({ camera: camera as PerspectiveCamera, controls: c, invalidate });
    return () => mapCamera.detach();
  }, [camera, invalidate]);

  /** Frames the whole map for this viewport; fog follows, so the far edge dissolves. */
  const frame = useCallback(() => {
    if (!fit.current) return;
    const ratio = size.width / size.height;
    const distance = fitOverview(ratio, FOV, fit.current.halfX, fit.current.halfZ);
    mapCamera.setOverview(distance, ratio);
    if (fog.current) {
      fog.current.near = distance * 0.9;
      fog.current.far = distance * 1.9;
    }
    invalidate();
  }, [size, invalidate]);

  useEffect(frame, [frame]);

  const onReady = useCallback(
    (measured: MapFit) => {
      fit.current = measured;
      mapCamera.setGround(measured.groundAt);
      setOccluders(measured.occluders);
      // The miniatures read the ground now, while the land still stands in
      // atlas space (the entrance below moves it).
      model.current?.updateWorldMatrix(true, true);
      setLandmarks(measured.bakedAtlas ? null : buildLandmarks(measured.groundAt));
      if (measured.heightAt) {
        const t0 = performance.now();
        const built = buildScenery({
          heightAt: measured.heightAt,
          waterLevel: measured.waterLevel,
          halfX: measured.halfX,
          halfZ: measured.halfZ,
          clear: CLEARINGS,
          compact,
        });
        if (debug) {
          const counts = Object.entries(built).map(([kind, items]) => `${kind} ${items.length}`).join(', ');
          console.info(`[atlas] scenery${compact ? " (compact)" : ""}: ${counts} (${Math.round(performance.now() - t0)} ms)`);
        }
        setScenery(built);
      }
      frame();
      const w = world.current!;
      // The sun's shadows cover the map and nothing else, at full resolution.
      fitShadow(key.current!, new Box3(new Vector3(-measured.halfX, -0.05, -measured.halfZ), new Vector3(measured.halfX, measured.top + 0.05, measured.halfZ)));
      const lights = [key.current!, fill.current!, rim.current!, sky.current!];
      // Compile every shader now, so the reveal never stalls on its first frame.
      gl.compile(scene, camera);

      const reduced = prefersReducedMotion();
      w.position.y = reduced ? 0 : -0.32;
      w.scale.setScalar(reduced ? 1 : 0.955);
      lights.forEach((l) => (l.intensity = 0));
      mapStore.set({ phase: 'entering' });

      // Shadows are drawn while the land moves, then frozen: nothing casts them afterwards.
      const redraw = () => {
        gl.shadowMap.needsUpdate = true;
        invalidate();
      };
      gsap
        .timeline({ delay: 0.35, onUpdate: redraw, onComplete: () => (redraw(), mapStore.set({ phase: 'ready' })) })
        .to(w.position, { y: 0, duration: reduced ? 0.6 : 2.6, ease: 'power3.out' }, 0)
        .to(w.scale, { x: 1, y: 1, z: 1, duration: reduced ? 0.6 : 2.6, ease: 'power3.out' }, 0)
        .to(sky.current!, { intensity: SKY.intensity, duration: 1.8, ease: 'power2.out' }, 0)
        .to(key.current!, { intensity: KEY.intensity, duration: 2.4, ease: 'power2.inOut' }, 0.15)
        .to(fill.current!, { intensity: FILL.intensity, duration: 2.4, ease: 'power2.inOut' }, 0.3)
        .to(rim.current!, { intensity: RIM.intensity, duration: 2.6, ease: 'power2.inOut' }, 0.5);
      mapCamera.intro(reduced ? 0.6 : 3.1);
    },
    [camera, compact, debug, frame, gl, invalidate, scene],
  );

  return (
    <>
      <fog ref={fog} attach="fog" args={['#050505', 10, 30]} />
      <hemisphereLight ref={sky} args={[SKY.sky, SKY.ground, SKY.intensity]} />
      <directionalLight
        ref={key}
        position={KEY.position}
        intensity={KEY.intensity}
        color={KEY.color}
        castShadow={shadows}
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.012}
        shadow-radius={2.5}
      />
      <directionalLight ref={fill} position={FILL.position} intensity={FILL.intensity} color={FILL.color} />
      <directionalLight ref={rim} position={RIM.position} intensity={RIM.intensity} color={RIM.color} />

      <group ref={world}>
        <MapModel ref={model} onReady={onReady} debug={debug} />
        {landmarks && <MapLandmarks pieces={landmarks} shadows={shadows} />}
        {scenery && <MapScenery scenery={scenery} shadows={shadows} />}
        {MAP_REGIONS.map((region) => (
          <MapHotspot key={region.id} region={region} occluders={occluders} />
        ))}
        {/* Finer detail, revealed as the camera comes closer. */}
        <MapPlaces occluders={occluders} />
      </group>

      <Ambient enabled={alive} />

      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.075}
        rotateSpeed={0.45}
        zoomSpeed={0.75}
        panSpeed={0.7}
        screenSpacePanning={false}
      />
    </>
  );
}

/** Missing file, broken WebGL: the page says so instead of going blank. */
class AtlasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[atlas] The map could not be shown:', error);
    mapStore.set({ phase: 'error' });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = { compact: boolean; debug: boolean };

export function MiddleEarthMap({ compact, debug }: Props) {
  return (
    <AtlasBoundary>
      <Canvas
        className="atlas__canvas"
        // Draw only when something moves: controls, a flight, the reveal.
        frameloop="demand"
        dpr={[1, compact ? 1.25 : 1.5]}
        shadows={!compact}
        camera={{ fov: FOV, near: 0.05, far: 80, position: [0, 9, 11] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.shadowMap.autoUpdate = false;
          gl.toneMappingExposure = EXPOSURE;
        }}
      >
        <color attach="background" args={['#050505']} />
        <Suspense fallback={null}>
          <Scene shadows={!compact} debug={debug} compact={compact} />
        </Suspense>
      </Canvas>
    </AtlasBoundary>
  );
}
