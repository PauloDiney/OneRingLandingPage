"""Rebuild the Third Age atlas from the pre-remodelling GLB (Python, NumPy, Pillow, Node)."""
import argparse
import io
import json
import struct
import subprocess
import tempfile
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from atlas_materials import architecture_surface, detail_ground, normal_image


ROOT = Path(__file__).resolve().parents[1]
WIDTH, HEIGHT = 2048, 1536
RNG = np.random.default_rng(3019)
WATERLINE = -.072  # The original's incised waterways sit below the dry depressions.


def original_tiles(source):
    data = source.read_bytes()
    length = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20 + length])
    body = data[28 + length:]

    def read(index):
        a = doc['accessors'][index]
        v = doc['bufferViews'][a['bufferView']]
        dtype = {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']]
        columns = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        offset = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.ndarray((a['count'], columns), dtype, body, offset,
                          (v.get('byteStride', columns * np.dtype(dtype).itemsize), np.dtype(dtype).itemsize)).copy()

    tiles = []
    for mesh in doc['meshes']:
        p = mesh['primitives'][0]
        water = doc['materials'][p['material']]['name'] == 'oceon'
        tiles.append((read(p['attributes']['POSITION']), read(p['attributes']['NORMAL']),
                      read(p['indices']).reshape(-1, 3), water))
    return tiles


def sculpt(x, y, z):
    # Raise exposed crests only. Rivers and lowland settlements keep their beds.
    misty = np.exp(-((x - (0.05 - 0.24 * (z + 1.6))) / 0.44)**2 - ((z + 1.3) / 1.65)**4)
    white = np.exp(-((z - 1.12 - 0.14 * x) / 0.40)**2 - ((x + 0.35) / 1.6)**4)
    redhorn = np.exp(-((x + 0.24) / 0.13)**2 - ((z + 0.70) / 0.15)**2)
    # Cirith Gorgor crosses the northwestern wall diagonally into Udun.
    gate = np.exp(-((x - 1.93 - .55*(z-.74))/.065)**2 - ((z-.74)/.17)**4)
    crest = np.maximum(0, y - 0.07) * (0.27 * misty + 0.21 * white + 0.43 * redhorn)
    return y + crest - .92*gate*np.maximum(0, y-.055)


def normalize(v):
    return v / np.maximum(1e-12, np.linalg.norm(v, axis=1, keepdims=True))


def prepare(tiles):
    vertices = np.concatenate([t[0] for t in tiles])
    lo, hi = vertices.min(axis=0), vertices.max(axis=0)
    center = (lo + hi) / 2
    center[1] = max(p[:, 1].max() for p, _, _, sea in tiles if sea)
    scale = 10 / (hi[0] - lo[0])
    span_z = float((hi[2] - lo[2]) * scale)
    for p, n, _, water in tiles:
        p[:] = (p - center) * scale
        p[:, 1] *= 2
        n[:, 1] /= 2
        if not water:
            x, y, z = p.T
            # Inverse-transpose Jacobian of the height change preserves the
            # source's smoothed normals across all 35 terrain tile boundaries.
            eps = 0.0001
            dx = (sculpt(x + eps, y, z) - sculpt(x - eps, y, z)) / (2 * eps)
            dz = (sculpt(x, y, z + eps) - sculpt(x, y, z - eps)) / (2 * eps)
            dy = (sculpt(x, y + eps, z) - sculpt(x, y - eps, z)) / (2 * eps)
            n[:, 1] /= dy
            n[:, 0] -= dx * n[:, 1]
            n[:, 2] -= dz * n[:, 1]
            p[:, 1] = sculpt(x, y, z)
        n[:] = normalize(n)
    return span_z


def orodruin():
    # Fonstad's profile (PDF p. 277): a small central cone, a broken rim
    # and broad, radially furrowed shoulders. The skirt intersects the DEM.
    points, triangles = [], []
    sides = 96
    profile = [(0, .206), (.009, .212), (.016, .286), (.022, .292), (.033, .251),
               (.052, .192), (.080, .146), (.115, .098), (.153, .068), (.205, .015)]
    for ring, (radius, elevation) in enumerate(profile):
        for i in range(sides):
            a = i * 2 * np.pi / sides
            ribs = .09 * np.sin(7*a + ring*.15) + .055*np.cos(11*a - .2*ring) + .028*np.sin(19*a)
            r = radius * (1 + ribs)
            lip = (.008 * np.sin(3*a) + .005 * np.cos(9*a)) if ring in (2, 3, 4) else 0
            points.append([2.35 + r*np.cos(a)*1.10, elevation + lip, 1.19 + r*np.sin(a)*.92])
            if ring:
                j = ring*sides+i
                k = ring*sides+(i+1) % sides
                if ring > 1:
                    triangles.append([j-sides, k-sides, j])
                triangles.append([j, k-sides, k])
    v, t = np.asarray(points, dtype='f4'), np.asarray(triangles, dtype='<u2')
    n = np.zeros_like(v)
    face = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for i in range(3):
        np.add.at(n, t[:, i], face)
    n[:sides] = [0, 1, 0]
    return v, normalize(n), t, False


def rasterize(tiles, span_z):
    """Top surface at each texel centre, including the incised inland rivers."""
    tris = np.concatenate([p[t] for p, _, t, water in tiles if not water])
    x, y, z = tris.transpose(2, 0, 1)
    x = (x / 10 + .5) * WIDTH - .5
    z = (z / span_z + .5) * HEIGHT - .5
    area = (x[:, 1]-x[:, 0])*(z[:, 2]-z[:, 0]) - (x[:, 2]-x[:, 0])*(z[:, 1]-z[:, 0])
    valid = abs(area) > 1e-6
    x, y, z, area = x[valid], y[valid], z[valid], area[valid]
    slope = ((y[:, 1]-y[:, 0])*(z[:, 2]-z[:, 0]) - (y[:, 2]-y[:, 0])*(z[:, 1]-z[:, 0])) / area
    fall = ((x[:, 1]-x[:, 0])*(y[:, 2]-y[:, 0]) - (x[:, 2]-x[:, 0])*(y[:, 1]-y[:, 0])) / area
    low, high = z.min(1), z.max(1)
    result = np.full((HEIGHT, WIDTH), -1, dtype='f4')
    for row in range(HEIGHT):
        ids = np.flatnonzero((low <= row) & (row <= high))
        if not ids.size:
            continue
        a, b = z[ids], np.roll(z[ids], -1, axis=1)
        left = x[ids]
        crossing = ((a <= row) & (row < b)) | ((b <= row) & (row < a))
        ends = left + (row - a) * (np.roll(left, -1, axis=1) - left) / np.where(a == b, 1, b-a)
        start = np.ceil(np.where(crossing, ends, WIDTH).min(1)).astype(int).clip(0, WIDTH)
        end = np.floor(np.where(crossing, ends, -1).max(1)).astype(int).clip(-1, WIDTH-1)
        counts = np.maximum(0, end-start+1)
        faces = np.repeat(ids, counts)
        col = np.arange(counts.sum()) + np.repeat(start - np.cumsum(counts) + counts, counts)
        vals = y[faces, 0] + slope[faces]*(col-x[faces, 0]) + fall[faces]*(row-z[faces, 0])
        np.maximum.at(result[row], col, vals)
    return result


# Northern Mirkwood narrows at the East Bight; Lorien lies in the angle of
# Celebrant and Anduin. Fangorn follows the eastern foothills above the Entwash.
WOODS = {
    'Mirkwood': [(.72,-2.69),(1.24,-2.77),(1.47,-2.54),(1.54,-2.27),(1.78,-2.05),
                 (1.82,-1.58),(1.66,-1.28),(1.43,-1.24),(1.48,-1.08),(1.69,-1.10),
                 (1.71,-.84),(1.56,-.57),(1.19,-.49),(.79,-.58),(.67,-.73),
                 (.89,-1.09),(.94,-1.37),(.81,-1.70),(.70,-2.05),(.61,-2.43)],
    'Fangorn': [(-.46,-.05),(-.31,-.18),(-.08,-.20),(.11,-.13),(.16,.08),
                (.10,.26),(-.08,.30),(-.19,.40),(-.40,.38),(-.51,.18)],
    'Lothlorien': [(-.10,-.75),(.10,-.83),(.32,-.79),(.41,-.69),(.35,-.55),
                   (.23,-.56),(.06,-.61),(-.10,-.65)],
    'Old Forest': [(-1.89,-1.29),(-1.75,-1.34),(-1.66,-1.26),(-1.72,-1.14),(-1.85,-1.15)],
}


def texture(height, span_z):
    def noise(w, h):
        coarse = Image.fromarray(RNG.random((h, w), dtype=np.float32))
        return np.asarray(coarse.resize((WIDTH, HEIGHT), Image.Resampling.BICUBIC)) - .5

    def mask(points, feather=.025):
        img = Image.new('L', (WIDTH, HEIGHT))
        xy = [((px/10+.5)*WIDTH, (pz/span_z+.5)*HEIGHT) for px, pz in points]
        ImageDraw.Draw(img).polygon(xy, fill=255)
        img = img.filter(ImageFilter.GaussianBlur(feather*WIDTH/10))
        base = np.asarray(img, dtype='f4')/255
        return np.clip(base + (broad + fine*.45)*1.4*base*(1-base), 0, 1)

    def paint(rgb, w):
        nonlocal color
        color += (np.asarray(rgb, dtype='f4') - color) * np.clip(w, 0, 1)[:, :, None]

    broad, fine, grit = noise(65, 47), noise(312, 230), noise(950, 700)
    x = ((np.arange(WIDTH, dtype='f4')+.5)/WIDTH-.5)*10
    z = (((np.arange(HEIGHT, dtype='f4')+.5)/HEIGHT-.5)*span_z)[:, None]
    color = np.empty((HEIGHT, WIDTH, 3), dtype='f4')
    color[:] = [119, 129, 83]
    paint([160, 151, 100], .25 + .50*broad + .24*fine)
    shire = mask([(-2.78,-1.70),(-2.53,-1.88),(-2.10,-1.74),(-1.96,-1.50),
                  (-1.94,-1.28),(-2.12,-1.08),(-2.69,-1.12)], .07)
    # Irregular strips of pasture and tilled ground around the Hobbit villages.
    along = (x + .39*z + .025*broad) * 18
    across = (z - .32*x + .016*fine) * 29
    strips = np.floor(across)
    parcels = np.floor(along + .43 * np.sin(strips*7.1))
    field_tone = np.mod(np.sin(parcels*31.4 + strips*14.6)*4563.7, 1)
    hedge = np.minimum(np.mod(across, 1), np.mod(along + .43*np.sin(strips*7.1), 1))
    paint([103, 139, 76], shire)
    paint([181, 157, 94], shire * field_tone * .75)
    paint([74, 102, 63], shire * np.clip(1 - 10*hedge, 0, .45))
    rohan = mask([(-.54,.45),(-.20,.28),(.72,-.06),(.98,.14),(.89,.76),
                  (1.02,1.01),(.48,.91),(-.08,.87),(-.49,.72)], .07)
    paint([183, 163, 93], rohan*(.93+.10*fine))
    brown = mask([(.61,-.46),(1.63,-.39),(1.86,-.14),(1.50,.24),(.93,.16),(.76,-.1)], .08)
    paint([157, 128, 86], brown)
    woods = {name: mask(points) for name, points in WOODS.items()}
    for name, cover in woods.items():
        paint([119, 133, 66] if name == 'Lothlorien' else [61, 92, 65], cover)
    marsh = mask([(1.23,.72),(1.39,.55),(1.67,.53),(1.78,.66),(1.65,.83),(1.36,.85)], .035)
    paint([83, 101, 76], marsh)
    paint([72, 108, 109], marsh*np.clip((np.sin(x*107 + z*71 + 7*fine) + broad*2)*.6,0,1))
    mordor = mask([(1.80,.70),(2.05,.57),(2.82,.76),(3.51,.71),(4.32,.49),
                   (4.41,1.75),(4.00,2.37),(3.12,2.65),(2.06,2.46),(1.80,2.19)], .065)
    paint([88, 76, 69], mordor)
    nurn = mask([(2.20,2.05),(2.59,1.86),(3.19,1.76),(3.64,1.59),(4.09,1.61),
                 (3.94,2.14),(3.35,2.43),(2.48,2.42)], .09)
    paint([127, 128, 82], nurn*.84)
    dz, dx = np.gradient(height, span_z/HEIGHT, 10/WIDTH)
    slope = np.hypot(dx, dz)
    rock = np.clip((height-.12)*3.6 + np.minimum(slope, 2)*.38 + fine*.26, 0, 1)
    paint([143, 139, 130], rock * (1-.8*mordor))
    redhorn = np.exp(-((x+.24)/.12)**2-((z+.70)/.14)**2)
    paint([153, 102, 83], redhorn * rock)
    white = np.exp(-((z-1.12-.14*x)/.42)**2)
    paint([190, 184, 161], white*rock*(1-mordor))
    snow = np.clip((height-.255+broad*.05+fine*.042)*8.4,0,1)*(1-mordor)
    paint([230, 231, 218], snow)
    cone_r = np.hypot((x-2.35)/1.10,(z-1.19)/.92)
    paint([66, 58, 57], np.clip((.20-cone_r)*14,0,1))
    paint([150, 74, 43], np.clip((.024-cone_r)*110,0,1))
    paint([64, 99, 97], np.clip((-.038-height)*25,0,1))
    grain = 1 + .11*broad + .08*fine + .06*grit
    grain += .04 * rock * np.sin(510*height + 13*x + 7*broad)
    color *= grain[:, :, None]
    base = Image.fromarray(color.clip(0,255).astype('uint8'))
    covers = (rock, mordor*(1-.9*nurn), np.maximum.reduce(list(woods.values())))
    albedo, normal = detail_ground(base, covers, height, snow)
    return albedo, normal, woods


def shallow_beds(y):
    # Preserve lowland topography above the banks. Compress the very deep
    # cuts inherited from the relief scan below them, including the coastline.
    depth = np.maximum(0, -.006-y)
    return np.maximum(y, -.006) - .007*np.log1p(depth/.007)


def water_surface(model, height, span_z):
    # One continuous water level for the sea, lakes and incised river system.
    # Distance to neighbouring dry ground lightens the shallows along the coast.
    size = (1024, 768)
    shore = Image.fromarray(np.uint8(height > WATERLINE)*255).resize(size)
    near = np.asarray(shore.filter(ImageFilter.GaussianBlur(15)), dtype='f4')/255
    far = np.asarray(shore.filter(ImageFilter.GaussianBlur(58)), dtype='f4')/255
    wave = Image.fromarray(RNG.random((230,70),dtype=np.float32)).resize(size, Image.Resampling.BICUBIC)
    blend = np.clip(.84*near + .44*far + .075*(np.asarray(wave)-.5), 0, 1)
    rgb = [41,76,88] + blend[:,:,None]*np.array([38,44,39])
    y, x = np.mgrid[:size[1], :size[0]]
    ripples = np.sin(y*.58 + x*.11 + 3.2*np.asarray(wave)) + .44*np.sin(y*.87 - x*.18)
    material = model.material('Belegaer | inland and coastal waters',[1,1,1],rough=.48,
                              img=Image.fromarray(rgb.astype('uint8')),
                              normal=normal_image(ripples, .22))
    corners = [[-5,-span_z/2],[-5,span_z/2],[5,span_z/2],[5,-span_z/2]]
    v = [[x,shallow_beds(WATERLINE),z] for x,z in corners]
    model.mesh('Belegaer','water',v,[[0,1,0]]*4,[0,1,2,0,2,3],material,[[0,0],[0,1],[1,1],[1,0]])


class Model:
    def __init__(self):
        self.doc = dict(asset={'version': '2.0', 'generator': 'One Ring atlas'}, scene=0,
                        scenes=[{'name': 'Middle-earth', 'nodes': [], 'extras': {'bakedAtlas': True}}],
                        nodes=[], meshes=[], materials=[], images=[], textures=[], accessors=[], bufferViews=[])
        self.body = bytearray()

    def append(self, key, value):
        self.doc[key].append(value)
        return len(self.doc[key])-1

    def view(self, data, **kwargs):
        self.body.extend(bytes(-len(self.body) % 4))
        offset = len(self.body)
        self.body.extend(data)
        return self.append('bufferViews', dict(buffer=0, byteOffset=offset, byteLength=len(data), **kwargs))

    def texture(self, name, img):
        buf = io.BytesIO()
        img.save(buf, format='JPEG', quality=89, subsampling=0)
        image = self.append('images', dict(name=name, mimeType='image/jpeg', bufferView=self.view(buf.getvalue())))
        return dict(index=self.append('textures', dict(source=image, sampler=0)))

    def material(self, name, color, rough=.92, metal=0, img=None, glow=None, normal=None):
        pbr = dict(baseColorFactor=list(color)+[1], roughnessFactor=rough, metallicFactor=metal)
        if img is not None:
            pbr['baseColorTexture'] = self.texture(name, img)
        mat = dict(name=name, pbrMetallicRoughness=pbr, doubleSided=True)
        if normal is not None:
            mat['normalTexture'] = self.texture(name+' | surface normal', normal)
        if glow:
            mat['emissiveFactor'] = glow
        return self.append('materials', mat)

    def mesh(self, name, role, p, n, indices, mat, uv=None):
        def attr(data, dtype, kind, component, target):
            data = np.ascontiguousarray(data, dtype=dtype)
            a = dict(bufferView=self.view(data.tobytes(), target=target), componentType=component,
                     count=len(data), type=kind)
            if kind == 'VEC3':
                a.update(min=data.min(0).tolist(), max=data.max(0).tolist())
            return self.append('accessors', a)

        positions = np.asarray(p, dtype='f4').reshape(-1,3)
        attrs = dict(POSITION=attr(positions,'<f4','VEC3',5126,34962),
                     NORMAL=attr(np.reshape(n,(-1,3)),'<f4','VEC3',5126,34962))
        if uv is not None:
            attrs['TEXCOORD_0'] = attr(uv,'<f4','VEC2',5126,34962)
        index = np.asarray(indices).ravel()
        small = index.max() <= 65535
        idx = attr(index,'<u2' if small else '<u4','SCALAR',5123 if small else 5125,34963)
        mesh = self.append('meshes', dict(name=name, primitives=[dict(attributes=attrs, indices=idx, material=mat)]))
        self.node(dict(name=name, mesh=mesh, extras={'atlasRole':role}))

    def node(self, node):
        self.doc['scenes'][0]['nodes'].append(self.append('nodes',node))

    def save(self, target):
        self.doc['buffers'] = [dict(byteLength=len(self.body))]
        self.doc['samplers'] = [dict(wrapS=33071, wrapT=33071, minFilter=9987, magFilter=9729)]
        raw = json.dumps(self.doc, ensure_ascii=False, separators=(',',':')).encode()
        raw += b' ' * (-len(raw) % 4)
        self.body.extend(bytes(-len(self.body) % 4))
        with target.open('wb') as f:
            f.write(struct.pack('<4sIIII',b'glTF',2,28+len(raw)+len(self.body),len(raw),0x4e4f534a))
            f.write(raw)
            f.write(struct.pack('<II',len(self.body),0x004e4942))
            f.write(self.body)


def woodland_material(model, name, dark, light):
    # The lower strip colours wood. The remaining strip varies foliage
    # by tree and graduates from shaded, low branches to the outer crown.
    size = 128
    u, v = np.meshgrid(np.linspace(0,1,size),np.linspace(0,1,size))
    bark = np.array([89,75,55]) + 7*np.sin(81*u)[:,:,None]
    tint = np.clip(.54*u + .48*v + .13*np.sin(39*u + 25*v)*np.cos(22*v),0,1)
    leaves = np.array(dark) + tint[:,:,None]*(np.array(light)-dark)
    img = Image.fromarray(np.where(v[:,:,None] < .19, bark, leaves).astype('uint8'))
    return model.material(name,[1,1,1],img=img)


def forest(model, name, mask, height, span_z, mat, clearings):
    # Sample clustered crowns inside the inked forest boundaries. Keep
    # riverbeds, rock faces and the settlement's clearing free of trees.
    rows, cols = np.nonzero((mask > .48) & (height > .009) & (height < .18))
    ids = RNG.choice(len(rows), size=round(len(rows)*1.6/85), replace=False)
    row, col = rows[ids], cols[ids]
    x, z = ((col+.5)/WIDTH-.5)*10, ((row+.5)/HEIGHT-.5)*span_z
    # Reserve room for the whole crown, including the irregular outer lobes.
    tree_height = RNG.uniform(.012,.026,len(x))
    r = tree_height * RNG.uniform(.7,1.3,len(x)) / 2
    keep = np.ones(len(x), dtype=bool)
    for c in clearings:
        keep &= np.hypot(x-c['x'], z-c['z']) > c['radius'] + 1.14*r
    x, z, h = x[keep], z[keep], height[row[keep],col[keep]]
    r, tree_height = r[keep], tree_height[keep]
    a = RNG.uniform(0,2*np.pi,len(x))[:,None] + np.arange(7)*2*np.pi/7
    tint = RNG.choice([.12,.36,.64,.88],len(x))[:,None]
    lobes = RNG.uniform(.81,1.14,a.shape)
    rings = [(.17,-.9,.04),(.115,.62,.12),(.48,.63,.24),(.99,1.02,.47),
             (.78,1.56,.72),(.31,1.93,.89),(.04,2.02,.97)]
    pts, uvs = [], []
    for radius, level, tone in rings:
        radius_at = r[:,None]*radius*lobes
        lift = tree_height[:,None]*(level+.12*np.sin(3*a))/2.14
        pts.append(np.stack([x[:,None]+radius_at*np.cos(a), h[:,None]+lift,
                             z[:,None]+radius_at*np.sin(a)],axis=2))
        uvs.append(np.stack([tint+.045*np.sin(a),tone+.016*np.cos(a)],axis=2))
    v = np.stack(pts,axis=1).reshape(-1,3)
    tris = []
    for ring in range(len(rings)-1):
        for j in range(7):
            a0, b = ring*7+j, ring*7+(j+1)%7
            tris.extend([[a0,a0+7,b],[b,a0+7,b+7]])
    tip = (len(rings)-1)*7
    tris.extend([[tip,tip+j+1,tip+j] for j in range(1,6)])
    t = (np.arange(len(x))[:,None,None]*len(rings)*7+np.asarray(tris)).reshape(-1,3)
    norm = np.zeros_like(v)
    face = np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for side in range(3):
        np.add.at(norm,t[:,side],face)
    model.mesh(name,'scenery',v,normalize(norm),t,mat,np.stack(uvs,axis=1).reshape(-1,2))
    # Trees are in random spatial order. A contiguous prefix gives compact
    # devices half a forest without splitting any canopy or copying its buffers.
    model.doc['nodes'][-1]['extras']['indicesPerTree'] = len(tris)*3


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='original GLB or its backup ZIP')
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.source.resolve() == args.output.resolve():
        parser.error('source and output must be different files')
    with tempfile.TemporaryDirectory(dir=args.output.parent) as temp:
        work = Path(temp).resolve()
        src = args.source
        if zipfile.is_zipfile(src):
            with zipfile.ZipFile(src) as backup:
                src = work/'original.glb'
                src.write_bytes(backup.read('models-src/Mapa3D.glb'))
        tiles = original_tiles(src)
        span_z = prepare(tiles)
        tiles.append(orodruin())
        height = rasterize(tiles,span_z)
        albedo, normal, woods = texture(height,span_z)
        model = Model()
        land = model.material('Terra-media | land cover',[1,1,1],img=albedo,normal=normal)
        for i,(p,n,t,water) in enumerate(tiles):
            if water:
                continue
            uv = p[:,[0,2]] / [10,span_z] + .5
            n[:,1] *= 1 + np.maximum(0,-.006-p[:,1])/.007
            p[:,1] = shallow_beds(p[:,1])
            name = 'Orodruin' if i == len(tiles)-1 else f'Relief {i+1:02d}'
            model.mesh(name,'land',p,normalize(n),t,land,uv)
        water_surface(model,height,span_z)
        canopy = woodland_material(model,'Woodland canopy',[48,71,53],[112,139,81])
        mallorn = woodland_material(model,'Mallorn canopy',[79,92,49],[177,166,94])
        shallow_beds(height).tofile(work/'height.bin')
        subprocess.run(['node','scripts/export-map-landmarks.mjs',str(work/'height.bin'),
                        str(work/'places.json'),str(WIDTH),str(HEIGHT),str(span_z)],cwd=ROOT,check=True)
        places = json.loads((work/'places.json').read_text(encoding='utf8'))
        for name, cover in woods.items():
            forest(model,name,cover,height,span_z,mallorn if name == 'Lothlorien' else canopy,
                   places['clearings'])
        for m in places['meshes']:
            surface, normal = architecture_surface(m['name'])
            mat = model.material(m['name'],m['color'],m['roughness'],m['metallic'],
                                 img=surface, normal=normal, glow=m['color'] if m['name']=='fire' else None)
            uv = np.reshape(m['uv'], (-1,2)) if surface is not None else None
            model.mesh('Landmarks | '+m['name'],'scenery',m['positions'],m['normals'],m['indices'],mat,uv)
        for place in places['places']:
            model.node(place)
        built = work/'atlas.glb'
        model.save(built)
        built.replace(args.output)


if __name__ == '__main__':
    main()
