# miralamendra.github.io

Personal website of Miral Amendra Seneviratne: urban informatics and planning, Sri Lanka.

A moonlit grass field rendered in WebGL2 (instanced grass, a wind simulation, a footstep trail revealed on scroll),
with the page content set in Fraunces and Inter and animated with GSAP and Lenis. Built with [Astro](https://astro.build).

```sh
npm install
npm run dev      # local preview
npm run build    # static site in dist/
```

Pushing to `main` builds and deploys the site to GitHub Pages (`.github/workflows/deploy.yml`).

Useful URL flags: `?debug` (render stats in `window.__perf`), `?nomotion` (page as reduced-motion visitors see it),
`?software` (still-frame mode used on computers without a graphics card).
