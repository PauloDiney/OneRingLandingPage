import { existsSync, readdirSync } from 'node:fs';
import { isAbsolute, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/*
 * The Ring section uses /public/images/one-ring.png when it exists and a
 * real-time render otherwise. Checking here, at build time, means the page
 * never requests a file that is not there (and never logs a 404 for it).
 * Restart the dev server after adding the image.
 */
const ringImage = fileURLToPath(new URL('./public/images/one-ring.png', import.meta.url));

/*
 * Pictures that arrive one by one: the character portraits (/personagens/),
 * the Chronicle's relics (/cronica/) and the peoples' hands (/povos/). A page
 * imports its virtual module (`virtual:character-images`,
 * `virtual:chronicle-images`, `virtual:peoples-images`): the pictures that
 * exist in its folder under public/images (<id>.webp, plus <id>-960.webp for
 * phones when present). Everything else gets a placeholder, and the page never
 * requests a file that is not there. In dev, adding or removing a file
 * reloads the page.
 */
function folderImages(moduleId: string, folder: string): Plugin {
  const resolvedId = `${String.fromCharCode(0)}${moduleId}`;
  const dir = fileURLToPath(new URL(`./public/images/${folder}`, import.meta.url));
  const inDir = (file: string) => {
    const rel = relative(dir, file);
    return !!rel && !rel.startsWith('..') && !isAbsolute(rel);
  };

  return {
    name: moduleId.replace('virtual:', ''),
    resolveId: (id) => (id === moduleId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return;
      const files = existsSync(dir) ? readdirSync(dir) : [];
      const images: Record<string, { src: string; small: string }> = {};
      for (const file of files) {
        const name = /^([a-z0-9-]+)\.webp$/.exec(file)?.[1];
        if (!name || name.endsWith('-960')) continue;
        const small = files.includes(`${name}-960.webp`) ? `${name}-960.webp` : file;
        images[name] = { src: `/images/${folder}/${file}`, small: `/images/${folder}/${small}` };
      }
      return `export default ${JSON.stringify(images)};`;
    },
    configureServer(server) {
      const onChange = (file: string) => {
        if (!inDir(file)) return;
        const mod = server.moduleGraph.getModuleById(resolvedId);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', onChange);
      server.watcher.on('unlink', onChange);
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    folderImages('virtual:character-images', 'Characters'),
    folderImages('virtual:chronicle-images', 'Chronicle'),
    folderImages('virtual:peoples-images', 'Peoples'),
  ],
  define: {
    __RING_IMAGE__: JSON.stringify(existsSync(ringImage) ? '/images/one-ring.png' : null),
  },
  build: {
    // The scroll-scrubbed videos are already optimised by ffmpeg; never inline them.
    assetsInlineLimit: 4096,
    rollupOptions: {
      // One entry per page. The atlas (/map/) is its own entry, so three.js
      // and the 3D code never weigh on the other pages; shared code is split
      // out once.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        map: fileURLToPath(new URL('./map/index.html', import.meta.url)),
        regions: fileURLToPath(new URL('./regions/index.html', import.meta.url)),
        journey: fileURLToPath(new URL('./journey/index.html', import.meta.url)),
        start: fileURLToPath(new URL('./comece/index.html', import.meta.url)),
        characters: fileURLToPath(new URL('./personagens/index.html', import.meta.url)),
        chronicle: fileURLToPath(new URL('./cronica/index.html', import.meta.url)),
        peoples: fileURLToPath(new URL('./povos/index.html', import.meta.url)),
      },
      output: {
        // Stable vendor chunks: the 3D stack (atlas only) and the site's
        // runtime (both pages) are cached apart from the code that changes.
        manualChunks(id) {
          if (/node_modules[\\/](three|three-stdlib|three-mesh-bvh|@react-three)[\\/]/.test(id)) return 'three';
          if (/node_modules[\\/](react|react-dom|scheduler|gsap)[\\/]/.test(id)) return 'vendor';
        },
      },
    },
    // three.js is one large, cacheable library, loaded by the atlas alone.
    chunkSizeWarningLimit: 1100,
  },
});
