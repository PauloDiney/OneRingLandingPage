import {
  AdditiveBlending,
  BufferAttribute,
  Color,
  DataTexture,
  DoubleSide,
  LatheGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PMREMGenerator,
  PlaneGeometry,
  RGBAFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/*
 * The studio's fixed equipment: the lights the objects reflect, the wear on
 * their surfaces, and the few shapes that are exactly what they stand for (a
 * ring, a stone, a table) or are only ever seen as a silhouette in the dark.
 */

/* ── Light ───────────────────────────────────────────────────────────── */

/**
 * A dark room with four cards of light, as in product photography: only what
 * they reflect shows. Turning this room (scene.environmentRotation) slides
 * the light across a surface, which costs nothing.
 */
export function studioEnvironment(pmrem: PMREMGenerator, kind: 'stone' | 'steel') {
  const room = new Scene();
  // Never quite black: the faint grey that draws the limb of a dark sphere.
  room.background = new Color(0.03, 0.033, 0.037);
  const plane = new PlaneGeometry(1, 1);
  const materials: ShaderMaterial[] = [];
  /** `soft`: how much of the card, from its edge inwards, fades to nothing (0–1). */
  const card = (width: number, height: number, position: [number, number, number], color: string, intensity: number, soft: number) => {
    const material = new ShaderMaterial({
      side: DoubleSide,
      transparent: true,
      blending: AdditiveBlending,
      uniforms: { uColor: { value: new Color(color).multiplyScalar(intensity) }, uSoft: { value: soft } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uSoft;
        varying vec2 vUv;
        void main() {
          vec2 edge = smoothstep(0.0, uSoft, 1.0 - abs(vUv * 2.0 - 1.0));
          gl_FragColor = vec4(uColor * edge.x * edge.y, 1.0);
        }`,
    });
    const mesh = new Mesh(plane, material);
    mesh.scale.set(width, height, 1);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    materials.push(material);
    room.add(mesh);
  };
  if (kind === 'steel') {
    // A flat blade shows whatever stands in front of it, so the room in front is a slope of light:
    // bright on the left, gone on the right, with one hard line in it.
    card(7, 7.5, [-6.4, 1.5, 5.2], '#d3dee9', 3.2, 1);
    card(0.7, 12, [-3.4, 0.6, 7], '#f0f5fa', 7, 0.9);
    card(3.4, 12, [5.6, 0.5, 4.6], '#b7c6d6', 1.7, 1);
    // Over the camera: for the upper face of a blade that lies down.
    card(14, 4.4, [-1, 6.2, 6], '#e2eaf2', 2.6, 1);
    // Both edges, from behind.
    card(1.1, 12, [-6.5, 0, -2.4], '#dbe7f3', 9, 0.8);
    card(1.1, 12, [6.5, 0, -2], '#cfdceb', 6, 0.8);
    // Overhead, warm: it runs along the guard.
    card(6, 2.4, [1, 6.6, 1.6], '#ffe9c9', 2.4, 1);
  } else {
    // The tower's window, on the left: tall, narrow, two lights wide and barred across.
    const look = new Vector3(-6, 1.4, 1.4);
    const aside = new Vector3(0, 1, 0).cross(look).normalize();
    for (const column of [-0.5, 0.5]) {
      for (let row = -1.5; row <= 1.5; row++) {
        const pane = look.clone().addScaledVector(aside, column * 0.72);
        card(0.58, 1.62, [pane.x, pane.y + row * 1.8, pane.z], '#dfe8f2', 12, 0.16);
      }
    }
    // Its spill on the wall behind: a wide, weak slope of light.
    card(7, 8, [-7, 1.6, 2.4], '#b9c6d4', 0.5, 1);
    // A low, broad one behind, to the right: the rim.
    card(5, 1.6, [4.5, 1.1, -5], '#c6d2de', 4, 0.8);
    // A small warm one, high: the only warmth in the room.
    card(2.6, 1.6, [2.6, 5.4, 2.2], '#ffe2b8', 2.6, 1);
    // Barely there, in front: so the near side is dark, not missing.
    card(9, 5, [1, 0.5, 8], '#8f9aa6', 0.07, 1);
  }

  const target = pmrem.fromScene(room);
  plane.dispose();
  materials.forEach((m) => m.dispose());
  return target;
}

/* ── Wear ────────────────────────────────────────────────────────────── */

/** Deterministic, so the stone has the same marks on every visit. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * A tiling height map: the fine grain of polished stone and a few hair
 * scratches. Used as bump and as roughness; it only shows up close.
 */
export function wearTexture(size: number, seed = 7) {
  const rand = random(seed);
  const height = new Float32Array(size * size);
  for (const [cells, weight] of [
    [8, 0.42],
    [24, 0.28],
    [64, 0.2],
    [160, 0.1],
  ] as const) {
    const grid = Float32Array.from({ length: cells * cells }, rand);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * cells;
        const v = (y / size) * cells;
        const i = Math.floor(u);
        const j = Math.floor(v);
        const fu = (u - i) ** 2 * (3 - 2 * (u - i));
        const fv = (v - j) ** 2 * (3 - 2 * (v - j));
        const at = (a: number, b: number) => grid[(b % cells) * cells + (a % cells)];
        height[y * size + x] +=
          weight * ((at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv);
      }
    }
  }
  for (let s = 0; s < 46; s++) {
    let x = rand() * size;
    let y = rand() * size;
    const angle = rand() * Math.PI;
    const length = size * (0.04 + rand() * 0.22);
    const depth = 0.12 + rand() * 0.2;
    for (let step = 0; step < length; step++) {
      const fade = Math.sin((step / length) * Math.PI);
      height[(Math.floor(y) % size) * size + (Math.floor(x) % size)] -= depth * fade;
      x = (x + Math.cos(angle) + size) % size;
      y = (y + Math.sin(angle) + size) % size;
    }
  }
  const data = new Uint8Array(size * size * 4);
  height.forEach((h, i) => {
    const value = Math.round(255 * Math.min(1, Math.max(0, h)));
    data.set([value, value, value, 255], i * 4);
  });
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/* ── Shapes ──────────────────────────────────────────────────────────── */

/** A plain band, as the Ring is described: domed outside, flat inside, no mark on it. Radius 1, axis up. */
export function bandGeometry(segments: number) {
  const half = 0.2;
  const inner = 0.9;
  const outer = 1.0;
  const round = 0.03;
  const points: Vector2[] = [];
  const corner = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= 5; i++) {
      const a = from + (i / 5) * (Math.PI / 2);
      points.push(new Vector2(cx + Math.cos(a) * round, cy + Math.sin(a) * round));
    }
  };
  corner(inner + round, -half + round, Math.PI);
  corner(outer - round, -half + round, Math.PI * 1.5);
  for (let i = 1; i < 12; i++) {
    const t = (i / 12) * 2 - 1;
    points.push(new Vector2(outer + 0.035 * (1 - t * t), t * (half - round)));
  }
  corner(outer - round, half - round, 0);
  corner(inner + round, half - round, Math.PI / 2);
  points.push(points[0].clone());
  const band = new LatheGeometry(points, segments);
  band.setAttribute('color', new BufferAttribute(new Float32Array(band.getAttribute('position').count * 3).fill(1), 3));
  return band;
}

/**
 * The table the Stones stood on: low, round, with a hollow at its centre. Its
 * top is at y = 0. Turned in separate bands, so that every step keeps its edge.
 */
export function tableGeometry(segments: number) {
  const bowl: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    bowl.push([0.001 + t * 0.62, -0.24 * (1 - t * t)]);
  }
  const bands: [number, number][][] = [
    bowl,
    // A raised lip around the stone, then the open top.
    [
      [0.62, 0],
      [0.64, 0.016],
      [0.7, 0.016],
      [0.72, 0],
    ],
    [
      [0.72, 0],
      [1.2, 0],
      [1.96, 0],
    ],
    // Two grooves near the rim.
    [
      [1.96, 0],
      [1.975, -0.03],
      [2.0, -0.03],
      [2.015, 0],
    ],
    [
      [2.015, 0],
      [2.06, 0],
    ],
    [
      [2.06, 0],
      [2.075, -0.03],
      [2.15, -0.03],
      [2.165, 0],
    ],
    [
      [2.165, 0],
      [2.5, 0],
    ],
    [
      [2.5, 0],
      [2.56, -0.02],
      [2.6, -0.07],
      [2.61, -0.13],
    ],
    [
      [2.61, -0.13],
      [2.61, -0.3],
    ],
    [
      [2.61, -0.3],
      [2.5, -0.36],
      [2.42, -0.36],
    ],
    [
      [2.42, -0.36],
      [2.36, -0.46],
      [2.34, -0.62],
    ],
    [
      [2.34, -0.62],
      [2.3, -1.1],
      [2.34, -1.6],
    ],
  ];
  const parts = bands.map((band) => {
    const part = new LatheGeometry(
      [...band].reverse().map(([x, y]) => new Vector2(x, y)),
      segments,
    );
    const at = part.getAttribute('position');
    const uv = part.getAttribute('uv');
    const color = new Float32Array(at.count * 3);
    const top = Math.abs(band[band.length - 1][0] - band[0][0]) > Math.abs(band[band.length - 1][1] - band[0][1]);
    for (let k = 0; k < at.count; k++) {
      const [x, y, z] = [at.getX(k), at.getY(k), at.getZ(k)];
      const r = Math.hypot(x, z);
      // The grain runs straight across the top, and down the side.
      if (top) uv.setXY(k, x, z);
      else uv.setXY(k, uv.getX(k) * 15, y);
      // The stone's own shade around its foot.
      color.fill(0.12 + 0.88 * Math.min(1, Math.max(0, (r - 0.55) / 0.85)) ** 0.8, k * 3, k * 3 + 3);
    }
    part.setAttribute('color', new BufferAttribute(color, 3));
    return part;
  });
  const table = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return table;
}

/** A small bottle: a drop of glass with a long neck. */
export function phialGeometry(segments: number) {
  const profile: [number, number][] = [
    [0.001, 0],
    [0.16, 0.03],
    [0.34, 0.2],
    [0.42, 0.45],
    [0.38, 0.75],
    [0.25, 1.1],
    [0.13, 1.45],
    [0.09, 1.75],
    [0.1, 1.95],
    [0.15, 2.0],
    [0.14, 2.08],
    [0.07, 2.14],
    [0.09, 2.28],
    [0.001, 2.42],
  ];
  return new LatheGeometry(
    profile.map(([x, y]) => new Vector2(x, y)),
    segments,
  );
}
