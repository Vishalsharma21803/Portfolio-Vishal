# Vishal Sharma’s portfolio

The site uses Vite, plain JavaScript, CSS and Canvas 2D. Use Node 24 or later.

## Run locally

```sh
npm ci
npm run dev
```

## Test and serve

```sh
npm test
npm run perf
npm run build
npm start
```

The tests use a separate .test-dist build and open a temporary local server. They use Chrome at /opt/google/chrome/chrome by default when available. On other systems, set CHROME_PATH to a Chrome executable or install Chromium with `npx playwright install chromium`. Performance sampling reports the browser's animation frame callbacks with simulated pointer motion over the hero, the intro photo trail, the scrolling project stack, the video, the contact printer and the footer name. Results depend on the browser, hardware and screen.

The production server binds to 127.0.0.1 on port 4187 by default. Set PORT to change it. Use `npm run build` and restart the server after changes. To start a new temporary public preview while the server is running, run `cloudflared tunnel --url http://127.0.0.1:4187`. Each new Quick Tunnel has a different address.

## Content and privacy

- Edit the introduction, availability, social links, biography, experience and contact information in [index.html](index.html). Project details live in [src/projects.js](src/projects.js). [src/case-page.js](src/case-page.js) renders the case studies. The Vite plugin in [vite.config.js](vite.config.js) serves them in development and generates static pages under `dist/works/` when building. The services previews, tool logos, scrolling text and project stack live in [src/interactions.js](src/interactions.js).
- The cover images are concept mockups. Original artwork and generation prompts are in [artwork](artwork/prompt.md).
- [src/boba.js](src/boba.js) animates the F4 jelly ghost and its strawberry cursor. The Boba toggle in the header remembers the preference locally, including earlier opt-outs. The companion pauses outside the page and respects reduced motion. The contact printer uses [src/printer.css](src/printer.css) and [src/interactions.js](src/interactions.js). Update [the downloadable vCard](public/Vishal-Sharma.vcf) when changing the printed contact details. The [initial previews](artwork/companions/try.html) and [pixel swimmer experiments](artwork/companions/arcade.html) are separate from the public site.
- The About section uses a real photo and a silent, opt-in video. The hero illustration has pointer and scroll parallax.
- Serve only the built dist directory. The public one-page PDF includes email and phone details. The private master résumé and raw media stay outside the build. The preview server asks crawlers to skip indexing.
