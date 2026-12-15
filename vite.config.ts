import { existsSync, readdirSync } from 'node:fs';
import { isAbsolute, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite';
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
 * the Chronicle's relics (/cronica/), the peoples' hands (/povos/), the
 * Shadow's signs (/sombra/) and the artifacts (/artifacts/). A page imports its virtual module
 * (`virtual:character-images`, `virtual:chronicle-images`,
 * `virtual:peoples-images`, `virtual:shadow-images`, `virtual:artifact-images`): the pictures that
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

/*
 * The pages, once: each entry's HTML, its address and the picture a shared
 * link shows (public/images/og/<og>.jpg, 1200 × 630). The 404 page has no
 * address of its own and is kept out of search.
 */
const PAGES = [
  { entry: 'main', html: 'index.html', path: '/', og: 'home' },
  { entry: 'map', html: 'map/index.html', path: '/map/', og: 'map' },
  { entry: 'regions', html: 'regions/index.html', path: '/regions/', og: 'regions' },
  { entry: 'journey', html: 'journey/index.html', path: '/journey/', og: 'journey' },
  { entry: 'start', html: 'comece/index.html', path: '/comece/', og: 'start' },
  { entry: 'characters', html: 'personagens/index.html', path: '/personagens/', og: 'characters' },
  { entry: 'chronicle', html: 'cronica/index.html', path: '/cronica/', og: 'chronicle' },
  { entry: 'peoples', html: 'povos/index.html', path: '/povos/', og: 'peoples' },
  { entry: 'shadow', html: 'sombra/index.html', path: '/sombra/', og: 'shadow' },
  { entry: 'artifacts', html: 'artifacts/index.html', path: '/artifacts/', og: 'artifacts' },
  { entry: 'notFound', html: '404.html', path: null, og: null },
] as const;

/*
 * Where the site lives, for the absolute addresses link previews and the
 * sitemap need: SITE_URL (e.g. https://example.com) or, on Vercel, the
 * project's production domain. Without one, previews get root-relative
 * pictures (most apps then show no picture) and no sitemap is written.
 */
const SITE_URL = (
  process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/+$/, '');

const SITE_NAME = 'The One Ring — Middle-earth';

/*
 * Link previews (Open Graph and Twitter cards) for every page, read from the
 * page's own <title> and description, plus robots.txt and sitemap.xml at
 * build time. The tags follow the HTML's language (English); the page itself
 * switches language once it runs, which crawlers do not wait for.
 */
function siteMeta(): Plugin {
  return {
    name: 'site-meta',
    transformIndexHtml(html, ctx) {
      const page = PAGES.find((p) => `/${p.html}` === ctx.path);
      if (!page?.og) return;
      const title = /<title>([^<]*)<\/title>/.exec(html)?.[1].trim() ?? SITE_NAME;
      const description = /name="description"\s+content="([^"]*)"/.exec(html)?.[1].trim() ?? '';
      const image = `${SITE_URL}/images/og/${page.og}.jpg`;
      const meta = (attr: 'property' | 'name', key: string, content: string): HtmlTagDescriptor => ({
        tag: 'meta',
        attrs: { [attr]: key, content },
        injectTo: 'head',
      });
      const tags = [
        meta('property', 'og:type', 'website'),
        meta('property', 'og:site_name', SITE_NAME),
        meta('property', 'og:title', title),
        meta('property', 'og:description', description),
        meta('property', 'og:image', image),
        meta('property', 'og:image:width', '1200'),
        meta('property', 'og:image:height', '630'),
        meta('property', 'og:locale', 'en_US'),
        meta('property', 'og:locale:alternate', 'pt_BR'),
        meta('name', 'twitter:card', 'summary_large_image'),
        meta('name', 'twitter:title', title),
        meta('name', 'twitter:description', description),
        meta('name', 'twitter:image', image),
      ];
      if (SITE_URL) {
        tags.push(meta('property', 'og:url', `${SITE_URL}${page.path}`), {
          tag: 'link',
          attrs: { rel: 'canonical', href: `${SITE_URL}${page.path}` },
          injectTo: 'head',
        });
      }
      return tags;
    },
    generateBundle() {
      const sitemap = SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : '';
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${sitemap}` });
      if (!SITE_URL) return;
      const urls = PAGES.filter((p) => p.path)
        .map((p) => `  <url><loc>${SITE_URL}${p.path}</loc></url>`)
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    folderImages('virtual:character-images', 'Characters'),
    folderImages('virtual:chronicle-images', 'Chronicle'),
    folderImages('virtual:peoples-images', 'Peoples'),
    folderImages('virtual:shadow-images', 'Shadow'),
    folderImages('virtual:artifact-images', 'Artifacts'),
    siteMeta(),
  ],
  define: {
    __RING_IMAGE__: JSON.stringify(existsSync(ringImage) ? '/images/one-ring.png' : null),
  },
  build: {
    // The scroll-scrubbed videos are already optimised by ffmpeg; never inline them.
    assetsInlineLimit: 4096,
    rollupOptions: {
      // One entry per page. Only the atlas (/map/) and the artifacts' studio
      // (/artifacts/, loaded after the page) use three.js, so it never weighs
      // on the other pages; shared code is split out once.
      input: Object.fromEntries(PAGES.map((p) => [p.entry, fileURLToPath(new URL(`./${p.html}`, import.meta.url))])),
      output: {
        // Stable vendor chunks: the 3D stack (atlas and artifacts) and the site's
        // runtime (every page) are cached apart from the code that changes.
        manualChunks(id) {
          // Vite's own import() helper: left alone it lands in the three chunk, and pages would load all of three.js for it.
          if (id.includes('vite/preload-helper')) return 'vendor';
          if (/node_modules[\\/](three|three-stdlib|three-mesh-bvh|@react-three)[\\/]/.test(id)) return 'three';
          if (/node_modules[\\/](react|react-dom|scheduler|gsap)[\\/]/.test(id)) return 'vendor';
        },
      },
    },
    // three.js is one large, cacheable library, loaded by the atlas and the artifacts' studio.
    chunkSizeWarningLimit: 1100,
  },
});
