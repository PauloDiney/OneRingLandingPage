"""Surface textures for the atlas, sampled from the project's four ground swatches."""
from pathlib import Path

import numpy as np
from PIL import Image


def normal_image(relief, strength):
    """Tangent-space normals from the small surface features, excluding the terrain slope."""
    dy, dx = np.gradient(relief.astype('f4'))
    vectors = np.stack((-strength * dx, -strength * dy, np.ones_like(dx)), axis=2)
    vectors /= np.linalg.norm(vectors, axis=2, keepdims=True)
    return Image.fromarray(np.uint8((vectors + 1) * 127.5))


def detail_ground(base, masks, elevation, snow):
    source = Path(__file__).resolve().parents[1] / 'models-src' / 'ground-materials.png'
    with Image.open(source) as sheet:
        w, h = sheet.size
        swatches = []
        for col, row in [(0, 0), (1, 0), (0, 1), (1, 1)]:
            # Inset the crop to exclude the boundary with its neighbour.
            bounds = (col*w//2+4, row*h//2+4, (col+1)*w//2-4, (row+1)*h//2-4)
            tile = np.asarray(sheet.crop(bounds).convert('RGB').resize((512, 512)), dtype='f4')
            swatches.append(tile / np.maximum(tile.mean(axis=(0, 1)), 1) - 1)

    def sample(tile, u, v):
        # Mirror at seams. Two non-aligned passes break up the mirrored motifs.
        def mirror(pos):
            return np.int32(511 * (1 - np.abs(np.mod(pos, 2) - 1)))
        return tile[mirror(v), mirror(u)]

    width, height = base.width * 2, base.height * 2
    base = base.resize((width, height), Image.Resampling.BICUBIC)
    paint = Image.new('RGB', base.size)
    relief = Image.new('F', base.size)
    col = np.arange(width, dtype='f4')[None, :]
    # Only the output images span the whole atlas at full resolution.
    for start in range(0, height, 96):
        end = min(height, start+96)
        row = np.arange(start, end, dtype='f4')[:, None]
        bounds = (0, start, width, end)
        color = np.asarray(base.crop(bounds), dtype='f4')
        def upsample(field):
            part = Image.fromarray(field[start//2:end//2].astype('f4', copy=False))
            return np.asarray(part.resize((width, end-start), Image.Resampling.BILINEAR))

        heights = upsample(elevation)
        u = col/147 + .12*np.sin(row/79) + .06*np.sin((col+row)/41)
        v = row/153 + .13*np.cos(col/87)
        detail = None
        for i, tile in enumerate(swatches):
            # The rock sample follows the altitude around the flanks of ridges.
            follow = 4.5 * heights if i in (1, 2) else 0
            first = sample(tile, u+follow, v-.6*follow)
            second = sample(tile, 1.6*u+.84*v, -.84*u+1.6*v+follow)
            pattern = .68*first + .32*second
            if detail is None:
                detail = pattern
            else:
                detail += (pattern-detail) * upsample(masks[i-1])[:, :, None]
        variation = np.clip(detail, -.68, .82) * (1 - .78*upsample(snow)[:, :, None])
        paint.paste(Image.fromarray(np.uint8(np.clip(color * (1 + .64*variation), 0, 255))), (0, start))
        relief.paste(Image.fromarray(variation.mean(axis=2)), (0, start))
    micro = np.asarray(relief.resize((width//2, height//2), Image.Resampling.LANCZOS))
    return paint, normal_image(micro, 2.6)


def architecture_surface(name):
    """Tile-sized materials for modelled masonry, medieval roofs, wood and iron."""
    size = 256
    y, x = np.mgrid[0:size, 0:size].astype('f4') / size
    rng = np.random.default_rng(327)
    grain = rng.normal(0, .035, x.shape).astype('f4')
    if name in ('stone', 'stoneShade', 'ironstone', 'obsidian'):
        row = np.floor(y * 12)
        course = np.mod(y*12, 1)
        brick = x*9 + .5*np.mod(row, 2) + .013*np.sin(2*np.pi*y*4)
        side = np.mod(brick, 1)
        joint = np.minimum(np.minimum(side, 1-side), np.minimum(course, 1-course))
        block = np.clip(joint*14, 0, 1)
        variation = np.mod(np.sin(31.3*row + 12.7*np.floor(brick))*4321, 1)
        surface = .54 + .3*block + .13*variation + grain
    elif name == 'timber':
        board = np.mod(x*8, 1)
        fibres = np.sin(2*np.pi*(x*37 + .48*np.sin(2*np.pi*y)))
        surface = .76 + .1*fibres + grain - .24*(board < .055)
    elif name in ('roof', 'thatch'):
        courses = np.mod(y*12, 1)
        slate = np.mod(x*14 + .5*np.floor(y*12), 1)
        if name == 'roof':
            surface = .67 + .25*courses + grain - .19*(slate < .05)
        else:
            surface = .83 + .07*np.sin(2*np.pi*(61*x+.22*np.sin(6.28*y))) + .09*courses + grain
    else:
        return None, None
    img = Image.fromarray(np.uint8(np.clip(surface, 0, 1)*255)).convert('RGB')
    return img, normal_image(surface, 2.1)
