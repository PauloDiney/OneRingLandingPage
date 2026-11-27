// Bake the same place catalogue and miniature designs used by the atlas.
// Called by remodel-map.py with a north-up Float32 height field.
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const [heightPath, output, width, height, spanZ] = process.argv.slice(2);
const heights = new Float32Array(Uint8Array.from(readFileSync(heightPath)).buffer);
function groundAt(x, z) {
  const col = Math.max(0, Math.min(width - 1, Math.floor((x / 10 + 0.5) * width)));
  const row = Math.max(0, Math.min(height - 1, Math.floor((z / spanZ + 0.5) * height)));
  return Math.max(0, heights[row * width + col]);
}

const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const { buildLandmarks, landmarkMaterials } = await vite.ssrLoadModule('/src/components/map/mapMiniatures.ts');
  const { MAP_PLACES } = await vite.ssrLoadModule('/src/data/mapPlaces.ts');
  const { CLEARINGS } = await vite.ssrLoadModule('/src/data/mapScenery.ts');
  const paints = landmarkMaterials();
  const meshes = buildLandmarks(groundAt).map(({ paint, geometry }) => ({
    name: paint,
    color: paints[paint].color.toArray(),
    roughness: paints[paint].roughness ?? 1,
    metallic: paints[paint].metalness ?? 0,
    positions: Array.from(geometry.attributes.position.array),
    normals: Array.from(geometry.attributes.normal.array),
    uv: Array.from(geometry.attributes.uv.array),
    indices: Array.from(geometry.index.array),
  }));
  const places = MAP_PLACES.map(({ id, position: [x, z], category }) => ({
    name: id, translation: [x, groundAt(x, z), z], extras: { category },
  }));
  writeFileSync(output, JSON.stringify({ meshes, places, clearings: CLEARINGS }));
} finally {
  await vite.close();
}
