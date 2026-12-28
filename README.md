# Vishal Sharma’s portfolio

The site uses Vite, plain JavaScript, CSS and SVG. Use Node 24 or later.

## Run locally

```sh
npm ci
npm run dev
```

## Contact form

The “Write to me” button opens a form that delivers messages to the owner’s Gmail through [Web3Forms](https://web3forms.com). Copy [.env.example](.env.example) to `.env` and set `VITE_WEB3FORMS_KEY` to the Web3Forms access key before `npm run build`; the key is embedded in the client bundle by design and only routes mail to the registered inbox. `.env` is gitignored. In CI, add the key as the `VITE_WEB3FORMS_KEY` repository secret. Without a key the form falls back to opening the visitor’s email app. Web3Forms rejects headless browser user agents, so automated tests mock the endpoint.

## Test and serve

```sh
npm test
npx playwright install chromium firefox webkit
npm run test:browsers
npm run perf
npm run build
npm start
```

Run the test commands sequentially. They share a separate `.test-dist` build and open a temporary local server. They use Chrome at /opt/google/chrome/chrome by default when available. On other systems, set CHROME_PATH to a Chrome executable or install Chromium with `npx playwright install chromium`. Performance sampling reports the browser's animation frame callbacks with simulated pointer motion over the hero, the intro photo trail, the scrolling project stack, the About portrait, the contact printer and the footer name. Results depend on the browser, hardware and screen.

The [cross-browser tests](tests/browsers.mjs) cover every route at 30 viewport sizes in Chromium, Firefox and WebKit. Install the required system libraries for Playwright on Linux. The [CI workflow](.github/workflows/portfolio.yml) includes this setup. The main suite checks keyboard and touch behavior, reduced motion, blocked JavaScript, enlarged fonts, accessible contrast and generated case pages.

The server binds to 127.0.0.1 on port 4187 by default. Set PORT to change it. Use `npm run build` and restart the server after changes. To start a new temporary public preview while the server is running, run `cloudflared tunnel --url http://127.0.0.1:4187`. Each new Quick Tunnel has a different address.

### Hosting

The Node server sends `noindex, nofollow` by default. Use `NODE_ENV=production npm start` behind the permanent hostname when the site should be searchable. Requests with a `*.trycloudflare.com` host stay excluded. Verify the final response at the public URL since a proxy can add its own headers.

On static hosting, publish only `dist/` at the site root. Preserve the headers in [server.mjs](server.mjs), the vCard content type and attachment disposition. Serve each case directory’s index file and return 404 for missing paths. Upload hashed assets before updating HTML and keep previous hashes available for visitors with an older document. The public email is deliberately readable without JavaScript.

## Content and privacy

- Edit the introduction, availability, social links, biography, experience and contact information in [index.html](index.html). Project details live in [src/projects.js](src/projects.js). [src/case-page.js](src/case-page.js) renders the case studies. The Vite plugin in [vite.config.js](vite.config.js) serves them in development and generates static pages under `dist/works/` when building. [src/home-page.js](src/home-page.js) renders the project list, services, tool logos and cards during the build. Keep these inputs limited to trusted local content. [src/interactions.js](src/interactions.js) and [src/work.js](src/work.js) enhance those elements in the browser.
- The cover images are concept mockups, except the PRDock images, which are crops of its own dashboard with example data. Original artwork and generation prompts are in [artwork](artwork/prompt.md).
- [src/boba.js](src/boba.js) animates the F4 jelly ghost and its strawberry cursor. The Boba toggle in the header remembers the preference locally, including earlier opt-outs. The companion pauses outside the page and respects reduced motion. The contact printer uses [src/printer.css](src/printer.css) and [src/interactions.js](src/interactions.js). Update [the downloadable vCard](public/Vishal-Sharma.vcf) when changing the printed contact details. The [initial previews](artwork/companions/try.html) and [pixel swimmer experiments](artwork/companions/arcade.html) are separate from the public site.
- The About section uses [the hillside portrait](public/vishal-about.jpg). CSS frames the original photo without color or brightness filters. The hero illustration has pointer and scroll parallax.
- Serve only the built dist directory. The public one-page PDF includes email and phone details. “View on Google Drive” links to the same file on Drive, so replace both when the résumé changes. The private master résumé and raw media stay outside the build. The preview server asks crawlers to skip indexing.
