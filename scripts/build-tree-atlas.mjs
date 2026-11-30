/*
 * Builds the atlas of tree sprites the map draws (src/components/map/mapTrees.ts):
 *
 *   node scripts/build-tree-atlas.mjs
 *
 * Sources: models-src/trees/<species>.webp (side view, about 1:2) and
 * <species>_top.webp (seen from above), with transparent backgrounds.
 * Output: public/textures/trees/atlas.webp (1536 × 768) and atlas_512.webp
 * (768 × 384, for phones).
 *
 *   ┌──────┬──────┬──────┬──────┬──────┬──────┐
 *   │ oak  │beech │birch │ pine │ fir  │mallorn│  side views, 256 × 512 each
 *   ├──────┼──────┼──────┼──────┼──────┼──────┤
 *   │ top  │ top  │ top  │ top  │ top  │ top  │  views from above, 256 × 256
 *   └──────┴──────┴──────┴──────┴──────┴──────┘
 *
 * Transparent pixels take the colour of the foliage nearby ("bleeding"), and
 * half-transparent edges lose the white they kept from the background: the
 * mipmaps of the texture then fade to leaf colour, never to a white or black
 * halo. Needs ffmpeg on the PATH (for WebP in and out); nothing else.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const SPECIES = ['oak', 'beech', 'birch', 'pine', 'fir', 'mallorn'];
const CELL = 256;
const W = CELL * SPECIES.length;
const H = CELL * 3;

const work = mkdtempSync(join(tmpdir(), 'trees-'));

/** A source image, scaled to fit w × h (foot on the bottom edge), as RGBA bytes. */
function load(file, w, h, inset) {
  const raw = join(work, 'cell.raw');
  const iw = w - 2 * inset;
  const ih = h - 2 * inset;
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-i', file,
    '-vf', `scale=${iw}:${ih}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${w}:${h}:(ow-iw)/2:${inset ? '(oh-ih)/2' : 'oh-ih'}:color=0x00000000`,
    '-f', 'rawvideo', '-pix_fmt', 'rgba', raw,
  ]);
  return readFileSync(raw);
}

/** Separable box blur of a Float32 plane, `passes` times (≈ gaussian). */
function blur(src, w, h, radius, passes) {
  // A copy: the passes swap buffers, and must never write into the source.
  let a = src.slice();
  let b = new Float32Array(src.length);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      let sum = 0;
      for (let x = -radius; x <= radius; x++) sum += a[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[y * w + x] = sum / (2 * radius + 1);
        sum += a[y * w + Math.min(w - 1, x + radius + 1)] - a[y * w + Math.max(0, x - radius)];
      }
    }
    [a, b] = [b, a];
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = -radius; y <= radius; y++) sum += a[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        b[y * w + x] = sum / (2 * radius + 1);
        sum += a[Math.min(h - 1, y + radius + 1) * w + x] - a[Math.max(0, y - radius) * w + x];
      }
    }
    [a, b] = [b, a];
  }
  return a;
}

/** Bleeds the foliage colour into the transparent pixels of one cell. */
function bleed(rgba, w, h) {
  const n = w * h;
  const alpha = new Float32Array(n);
  const premult = [0, 1, 2].map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3] / 255;
    alpha[i] = a;
    for (let c = 0; c < 3; c++) premult[c][i] = (rgba[i * 4 + c] / 255) * a;
  }
  const weight = blur(alpha, w, h, 6, 3);
  const fill = premult.map((p) => blur(p, w, h, 6, 3));
  for (let i = 0; i < n; i++) {
    const a = alpha[i];
    if (a >= 0.98) continue;
    // Fully transparent: the colour around. Half transparent edges keep less of
    // their own colour the more transparent they are (that is where the white
    // background survived).
    const keep = a * a;
    for (let c = 0; c < 3; c++) {
      const around = weight[i] > 1e-4 ? fill[c][i] / weight[i] : 0.25;
      rgba[i * 4 + c] = Math.round(255 * Math.min(1, around * (1 - keep) + (rgba[i * 4 + c] / 255) * keep));
    }
  }
  return rgba;
}

const atlas = Buffer.alloc(W * H * 4);
function paste(cell, x0, y0, w, h) {
  for (let y = 0; y < h; y++) cell.copy(atlas, ((y0 + y) * W + x0) * 4, y * w * 4, (y + 1) * w * 4);
}

try {
  SPECIES.forEach((species, i) => {
    const side = bleed(load(`models-src/trees/${species}.webp`, CELL, CELL * 2, 0), CELL, CELL * 2);
    paste(side, i * CELL, 0, CELL, CELL * 2);
    // An 8 px transparent margin keeps the crowns seen from above apart from the trunks above them.
    const top = bleed(load(`models-src/trees/${species}_top.webp`, CELL, CELL, 8), CELL, CELL);
    paste(top, i * CELL, CELL * 2, CELL, CELL);
  });
  const raw = join(work, 'atlas.raw');
  writeFileSync(raw, atlas);
  for (const [name, scale] of [['atlas', 1], ['atlas_512', 0.5]]) {
    execFileSync('ffmpeg', [
      '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', raw,
      '-vf', `scale=${W * scale}:${H * scale}:flags=lanczos`,
      '-c:v', 'libwebp', '-quality', '88', '-pix_fmt', 'yuva420p', `public/textures/trees/${name}.webp`,
    ]);
  }
  console.log(`public/textures/trees/atlas.webp (${W} × ${H}) and atlas_512.webp`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
