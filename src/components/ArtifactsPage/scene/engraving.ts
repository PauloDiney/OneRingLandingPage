import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';

/*
 * Engraving: drawn by hand on a canvas, then read by the GPU as depth. White
 * is cut, black is untouched. The result holds the slope of the cut in x and
 * y (red, green), the cut itself (blue) and, on a tile, clouds of wear (alpha), which is all a surface needs to
 * catch the light on one wall of a line and lose it on the other.
 */

type Ink = CanvasRenderingContext2D;

/** [left, top, right, bottom], in the sword's own pixels, downwards from the guard (see forge.ts). */
type Rect = [number, number, number, number];

export type Relief = {
  target: WebGLRenderTarget;
  /** The same rectangle the way the shader wants it: left, bottom, width, height, with y up. */
  rect: Vector4;
};

type ReliefOptions = {
  rect: Rect;
  size: [number, number];
  draw: (ink: Ink) => void;
  /** Covers the surface by repeating. */
  tile?: boolean;
  /** How steep a slope has to be to count as a wall. */
  gain?: number;
};

export function relief(gl: WebGLRenderer, { rect, size, draw, tile, gain = 8 }: ReliefOptions): Relief {
  const [left, top, right, bottom] = rect;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = size;
  const ink = canvas.getContext('2d')!;
  ink.fillStyle = '#000';
  ink.fillRect(0, 0, canvas.width, canvas.height);
  ink.scale(canvas.width / (right - left), canvas.height / (bottom - top));
  ink.translate(-left, -top);
  ink.fillStyle = ink.strokeStyle = '#fff';
  ink.lineCap = ink.lineJoin = 'round';
  draw(ink);

  const source = new CanvasTexture(canvas);
  source.minFilter = LinearFilter;
  source.generateMipmaps = false;
  if (tile) source.wrapS = source.wrapT = RepeatWrapping;
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uInk: { value: source },
      uTexel: { value: new Vector2(1 / size[0], 1 / size[1]) },
      uGain: { value: gain },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }',
    // The slope of a blurred line: no steps, however few greys the canvas had.
    fragmentShader: /* glsl */ `
      uniform sampler2D uInk;
      uniform vec2 uTexel;
      uniform float uGain;
      varying vec2 vUv;
      // Noise that repeats with the square: the clouds time leaves on a surface.
      float at(vec2 p, float cells) {
        p = mod(p, cells);
        vec2 q = fract(p * vec2(0.1031, 0.1137) + cells * 0.017);
        q += dot(q, q.yx + 33.33);
        return fract((q.x + q.y) * q.x * 41.7);
      }
      float cloud(vec2 p, float cells) {
        p *= cells;
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(at(i, cells), at(i + vec2(1, 0), cells), f.x), mix(at(i + vec2(0, 1), cells), at(i + vec2(1, 1), cells), f.x), f.y);
      }
      void main() {
        vec2 slope = vec2(0.0);
        float cut = 0.0;
        float total = 0.0;
        float lean = 0.0;
        for (int y = -3; y <= 3; y++) {
          for (int x = -3; x <= 3; x++) {
            vec2 d = vec2(float(x), float(y));
            float w = exp(-dot(d, d) * 0.22);
            float ink = texture2D(uInk, vUv + d * uTexel).r;
            slope += ink * d * w;
            lean += d.x * d.x * w;
            cut += ink * w;
            total += w;
          }
        }
        gl_FragColor = vec4(clamp(slope / lean * uGain, -1.0, 1.0) * 0.5 + 0.5, cut / total,
          0.4 * cloud(vUv, 5.0) + 0.26 * cloud(vUv, 13.0) + 0.18 * cloud(vUv, 31.0) + 0.16 * cloud(vUv, 71.0));
      }`,
  });
  material.blending = NoBlending; // alpha holds the clouds
  const target = new WebGLRenderTarget(size[0], size[1], {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  });
  if (tile) target.texture.wrapS = target.texture.wrapT = RepeatWrapping;
  target.texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const scene = new Scene();
  const plane = new PlaneGeometry(1, 1);
  const quad = new Mesh(plane, material);
  quad.frustumCulled = false;
  scene.add(quad);
  const before = gl.getRenderTarget();
  gl.setRenderTarget(target);
  gl.render(scene, new OrthographicCamera());
  gl.setRenderTarget(before);
  plane.dispose();
  material.dispose();
  source.dispose();
  canvas.width = canvas.height = 0;
  return { target, rect: new Vector4(left, -bottom, right - left, bottom - top) };
}

/* ── Strokes ─────────────────────────────────────────────────────────── */

/** A cut with sloping walls that meet at the bottom: the same shape, smaller and deeper, many times over. */
function chisel(ink: Ink, steps: number, shape: (t: number) => void) {
  ink.save();
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    ink.globalAlpha = 1 / (steps - i);
    ink.beginPath();
    shape(t);
    ink.fill();
  }
  ink.restore();
}

function star(ink: Ink, x: number, y: number, size: number) {
  chisel(ink, 18, (t) => {
    const k = size * (1 - t);
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 0.17 : i % 4 ? 0.46 : i % 8 ? 0.74 : 1;
      ink.lineTo(x + Math.cos(angle) * r * k, y + Math.sin(angle) * r * k);
    }
    ink.closePath();
  });
}

function sun(ink: Ink, x: number, y: number, r: number) {
  ink.lineWidth = r * 0.13;
  ink.beginPath();
  ink.arc(x, y, r, 0, Math.PI * 2);
  ink.stroke();
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const length = r * (i % 2 ? 1.16 : 1.5);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    chisel(ink, 12, (t) => {
      const side = (way: number, k: number) => {
        const out = r * 1.16 + length * k;
        const wave = Math.sin(k * Math.PI * 2) * r * 0.1 * (0.4 + k);
        const off = wave + way * r * 0.15 * (1 - k) * (1 - t);
        ink.lineTo(x + c * out - s * off, y + s * out + c * off);
      };
      for (let k = 0; k <= 12; k++) side(1, k / 12);
      for (let k = 12; k >= 0; k--) side(-1, k / 12);
      ink.closePath();
    });
  }
}

/** A crescent, its horns towards the guard. */
function moon(ink: Ink, x: number, y: number, r: number) {
  chisel(ink, 16, (t) => {
    const thin = t * r * 0.2;
    const outer = r - thin;
    const inner = r * 0.8 + thin;
    const shift = r * 0.42;
    // Where the two circles cross: the tips of the horns.
    const h = (outer * outer - inner * inner + shift * shift) / (2 * shift);
    if (Math.abs(h) >= outer || Math.abs(h - shift) >= inner) return;
    const a = Math.acos(h / outer);
    const b = Math.acos((h - shift) / inner);
    ink.arc(x, y, outer, -Math.PI / 2 + a, -Math.PI / 2 - a + Math.PI * 2);
    ink.arc(x, y - shift, inner, -Math.PI / 2 - b + Math.PI * 2, -Math.PI / 2 + b, true);
    ink.closePath();
  });
}

/** The site's rune face (src/styles/scripts.css). Without it, no runes: never Latin letters on a blade. */
export const RUNES = '40px "Runes Display"';

/** One line of runes down the blade, letter by letter. */
function runes(ink: Ink, words: string, x: number, from: number, to: number, size: number, way: 1 | -1) {
  if (!document.fonts.check(RUNES, 'A')) return;
  const letters = [...words.toUpperCase()];
  const step = (to - from) / letters.length;
  ink.save();
  ink.font = `${size}px "Runes Display"`;
  ink.textAlign = 'center';
  ink.textBaseline = 'alphabetic';
  letters.forEach((letter, i) => {
    const y = way === 1 ? from + (i + 0.5) * step : to - (i + 0.5) * step;
    ink.save();
    ink.translate(x, y);
    ink.rotate((way * Math.PI) / 2);
    if (letter === ' ') {
      ink.beginPath();
      ink.arc(0, 0, size * 0.07, 0, Math.PI * 2);
      ink.fill();
    } else ink.fillText(letter, 0, size * 0.35);
    ink.restore();
  });
  ink.restore();
}

type Path = (t: number) => [number, number];

/** A line that swells in the middle and dies at its ends. */
function tendril(ink: Ink, path: Path, width: number, from = 0, to = 1) {
  const steps = 90;
  let last = path(from);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const next = path(from + (to - from) * t);
    ink.lineWidth = width * (0.25 + 0.75 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)), 0.6));
    ink.beginPath();
    ink.moveTo(...last);
    ink.lineTo(...next);
    ink.stroke();
    last = next;
  }
}

/** A long leaf: its outline, its vein, and a hollow between them. */
function leaf(ink: Ink, x: number, y: number, angle: number, length: number, width: number) {
  ink.save();
  ink.translate(x, y);
  ink.rotate(angle);
  const outline = (k: number) => {
    ink.moveTo(0, 0);
    ink.bezierCurveTo(length * 0.25, -width * k, length * 0.7, -width * 0.8 * k, length, width * 0.14);
    ink.bezierCurveTo(length * 0.66, width * 0.5 * k, length * 0.28, width * 0.62 * k, 0, 0);
  };
  ink.globalAlpha = 0.35;
  ink.beginPath();
  outline(1);
  ink.fill();
  ink.globalAlpha = 1;
  ink.lineWidth = width * 0.13;
  ink.beginPath();
  outline(1);
  ink.stroke();
  ink.lineWidth = width * 0.1;
  ink.beginPath();
  ink.moveTo(0, 0);
  ink.quadraticCurveTo(length * 0.45, -width * 0.12, length * 0.86, width * 0.06);
  ink.stroke();
  ink.restore();
}

type Vine = { line: Path; amp: (t: number) => number; waves: number; width: number; leaf: [number, number]; phase?: number };

/** Two stems wound around one line, with a leaf at every turn. */
function vine(ink: Ink, { line, amp, waves, width, leaf: [length, breadth], phase = 0 }: Vine) {
  const normal = (t: number): [number, number] => {
    const [a, b] = [line(Math.max(0, t - 0.004)), line(Math.min(1, t + 0.004))];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  };
  const stem =
    (way: number): Path =>
    (t) => {
      const [x, y] = line(t);
      const [nx, ny] = normal(t);
      const off = way * amp(t) * Math.sin((t * waves + phase) * Math.PI * 2);
      return [x + nx * off, y + ny * off];
    };
  tendril(ink, stem(1), width);
  tendril(ink, stem(-1), width * 0.62, 0.03, 0.93);
  for (let i = 0; i < waves * 2 - 0.5; i++) {
    const t = (i / 2 + 0.25 - phase) / waves;
    if (t <= 0.02 || t >= 0.97) continue;
    const way = i % 2 ? -1 : 1;
    const from = stem(way)(t - 0.12 / waves);
    const [a, b] = [line(t), line(Math.min(1, t + 0.02))];
    const along = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const size = 1 - 0.35 * t;
    leaf(ink, ...from, along + way * 0.42, length * size, way * breadth * size);
    leaf(ink, ...stem(-way)(t + 0.06 / waves), along - way * 0.3, length * 0.62 * size, -way * breadth * 0.62 * size);
  }
}

/* ── What is cut on each sword ───────────────────────────────────────── */

/**
 * Andúril's device, as The Fellowship of the Ring gives it: seven stars set
 * between the crescent Moon and the rayed Sun, with runes about them. The
 * book never says what the runes spell; these are the sword's own names.
 */
export function andurilDevice(gl: WebGLRenderer, scale: number) {
  return relief(gl, {
    rect: [-36, 24, 36, 352],
    size: [1024 * scale, 4096 * scale],
    gain: 8 * scale,
    draw: (ink) => {
      sun(ink, 0, 66, 7.2);
      for (let i = 0; i < 7; i++) star(ink, 0, 110 + i * 27, 10.6);
      moon(ink, 0, 306, 9.2);
      runes(ink, 'Anduril Flame of the West', -23.4, 50, 324, 8, -1);
      runes(ink, 'Narsil Elendil Isildur', 23.4, 50, 324, 8, 1);
    },
  });
}

export function stingVine(gl: WebGLRenderer, scale: number) {
  return relief(gl, {
    rect: [-64, 8, 64, 468],
    size: [768 * scale, 3072 * scale],
    gain: 7 * scale,
    draw: (ink) => {
      vine(ink, {
        line: (t) => [-26 * Math.pow(1 - t, 2) + 5 * Math.sin(t * 3.2), 36 + t * 410],
        amp: (t) => 21 * Math.pow(1 - t, 0.55) + 2,
        waves: 2.5,
        width: 2.3,
        leaf: [46, 15],
        phase: 0.06,
      });
    },
  });
}

export function glamdringVine(gl: WebGLRenderer, scale: number) {
  return relief(gl, {
    rect: [-66, 0, 66, 760],
    size: [768 * scale, 4096 * scale],
    gain: 6 * scale,
    draw: (ink) => {
      for (const way of [1, -1] as const) {
        ink.save();
        ink.scale(way, 1);
        vine(ink, {
          line: (t) => [33 - 7 * Math.min(1, t * 5) + 4 * t, 26 + t * 480],
          amp: (t) => 11.5 - 3.5 * t,
          waves: 4,
          width: 1.9,
          leaf: [40, 11],
          phase: 0.1,
        });
        ink.restore();
      }
      runes(ink, 'Glamdring', -31, 552, 716, 15, -1);
      runes(ink, 'Foe Hammer', 31, 552, 716, 15, 1);
    },
  });
}

export function glamdringGuard(gl: WebGLRenderer, scale: number) {
  return relief(gl, {
    rect: [-210, -40, 210, 70],
    size: [2048 * scale, 512 * scale],
    gain: 6 * scale,
    draw: (ink) => {
      for (const way of [1, -1]) {
        ink.save();
        ink.scale(way, 1);
        vine(ink, {
          line: (t) => [30 + t * 150, 0 - 12 * Math.sin(t * 2.2) + 33 * t * t * t + 2 * t],
          amp: (t) => 8 * (1 - t) + 0.8,
          waves: 2.5,
          width: 1.7,
          leaf: [27, 8.5],
        });
        ink.restore();
      }
    },
  });
}

/* ── Wear ────────────────────────────────────────────────────────────── */

/** Deterministic: the same scratches on every visit. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Draws something at every place where it would show once the square repeats. */
const everywhere = (ink: Ink, size: number, draw: () => void) => {
  for (const x of [-size, 0, size]) {
    for (const y of [-size, 0, size]) {
      ink.save();
      ink.translate(x, y);
      draw();
      ink.restore();
    }
  }
};

/** Ground along its length by hand, then used: long faint lines, a few real scratches, and pits. */
export function steelWear(gl: WebGLRenderer, size: number) {
  const roll = dice(11);
  return relief(gl, {
    rect: [0, 0, 1, 1],
    size: [size, size],
    tile: true,
    gain: 9,
    draw: (ink) => {
      const strokes: { x: number; y: number; a: number; l: number; w: number; o: number; b: number }[] = [];
      for (let i = 0; i < 1700; i++) {
        strokes.push({
          x: roll(),
          y: roll(),
          a: Math.PI / 2 + (roll() - 0.5) * 0.12,
          l: 0.08 + roll() * 0.4,
          w: 0.0004 + roll() * 0.0006,
          o: 0.04 + roll() * 0.14,
          b: 0,
        });
      }
      for (let i = 0; i < 110; i++) {
        const deep = roll() ** 3;
        strokes.push({
          x: roll(),
          y: roll(),
          a: roll() * Math.PI,
          l: 0.03 + roll() * 0.22,
          w: 0.0005 + deep * 0.0008,
          o: 0.08 + deep * 0.5,
          b: (roll() - 0.5) * 0.05,
        });
      }
      const pits = Array.from({ length: 70 }, () => ({ x: roll(), y: roll(), r: 0.0008 + roll() ** 4 * 0.006, o: 0.15 + roll() * 0.5 }));
      everywhere(ink, 1, () => {
        for (const { x, y, a, l, w, o, b } of strokes) {
          const [dx, dy] = [Math.cos(a) * l, Math.sin(a) * l];
          if (Math.max(x, x + dx) < 0 || Math.min(x, x + dx) > 1 || y + dy < 0 || y > 1) continue;
          ink.globalAlpha = o;
          ink.lineWidth = w;
          ink.beginPath();
          ink.moveTo(x, y);
          ink.quadraticCurveTo(x + dx / 2 - dy * b, y + dy / 2 + dx * b, x + dx, y + dy);
          ink.stroke();
        }
        for (const { x, y, r, o } of pits) {
          ink.globalAlpha = o;
          ink.beginPath();
          ink.ellipse(x, y, r, r * 0.7, x * 9, 0, Math.PI * 2);
          ink.fill();
        }
      });
    },
  });
}

/** Skin: leather on one sword, pale horn-like hide on the Elves'. Creases that cross and never quite meet. */
export function hideWear(gl: WebGLRenderer, size: number) {
  const roll = dice(29);
  return relief(gl, {
    rect: [0, 0, 1, 1],
    size: [size, size],
    tile: true,
    gain: 5,
    draw: (ink) => {
      const folds = Array.from({ length: 620 }, (_, i) => ({
        x: roll(),
        y: roll(),
        a: roll() * Math.PI * 2,
        l: i < 90 ? 0.08 + roll() * 0.12 : 0.012 + roll() * 0.04,
        w: i < 90 ? 0.0022 : 0.0014 + roll() * 0.002,
        o: i < 90 ? 0.75 : 0.2 + roll() * 0.4,
        b: (roll() - 0.5) * 0.3,
      }));
      everywhere(ink, 1, () => {
        for (const { x, y, a, l, w, o, b } of folds) {
          const [dx, dy] = [Math.cos(a) * l, Math.sin(a) * l];
          ink.globalAlpha = o;
          ink.lineWidth = w;
          ink.beginPath();
          ink.moveTo(x, y);
          ink.quadraticCurveTo(x + dx / 2 - dy * b, y + dy / 2 + dx * b, x + dx, y + dy);
          ink.stroke();
        }
      });
    },
  });
}
