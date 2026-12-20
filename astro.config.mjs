// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://miralamendra.github.io',
  devToolbar: { enabled: false },
  redirects: { '/publication': '/work/urban-growth/', '/research': '/', '/work': '/', '/work/print': '/work/design/', '/work/last-light': '/work/design/' },
});
