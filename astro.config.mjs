// @ts-check
import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

/* A script that imports another one is only found out about once it has arrived, which costs a whole round trip on a slow line. This names them all in the page. */
const ahead = { name: 'ahead', hooks: { 'astro:build:done': (/** @type {{ dir: URL }} */ { dir }) => {
  const root = fileURLToPath(dir), needs = (/** @type {string} */ f, /** @type {Set<string>} */ seen) => { for (const m of fs.readFileSync(root + f, 'utf8').matchAll(/(?:^|[;}])import(?:[^"'()]*?from)?["']\.\/([^"']+\.js)["']/g)) { const n = '_astro/' + m[1]; if (!seen.has(n)) { seen.add(n); needs(n, seen); } } return seen; };
  for (const f of /** @type {string[]} */ (fs.readdirSync(root, { recursive: true }))) if (f.endsWith('.html')) {
    const html = fs.readFileSync(root + f, 'utf8'), own = [...html.matchAll(/<script type="module" src="\/([^"]+)"/g)].map((m) => m[1]), all = new Set(own); own.forEach((s) => needs(s, all));
    if (all.size) fs.writeFileSync(root + f, html.replace('</title>', '</title>' + [...all].map((s) => `<link rel="modulepreload" href="/${s}">`).join('')));
  }
} } };

// https://astro.build/config
export default defineConfig({
  site: 'https://miralamendra.github.io',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
  integrations: [ahead],
  redirects: { '/publication': '/work/urban-growth/', '/research': '/', '/work': '/', '/work/print': '/work/design/', '/work/last-light': '/work/design/' },
});
