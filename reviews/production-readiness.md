# Portfolio production review

## Lighter hero and header

After `3df279d`, the two desktop corner gradients were removed and the header and phone overlays were lightened. The earlier contrast measurements below apply to the darker build. At 1440×900 in Chrome the default cream text measured about 3.2∶1 for navigation and 2.7∶1 for availability. Both are below the 4.5∶1 target for small text. With the system’s increased contrast setting, dark text on the same orange measured about 5.6∶1 and 6.7∶1 respectively.

## Follow-up after the fixes

16 December 2026 · Verification of changes since `084c664`

**The reproduced problems passed their regression checks.** The original audit below records the earlier build. Its screenshots show the issues before correction.

- The menu puts its links after the trigger on narrow screens. Forward and reverse keyboard traversal, Escape and navigation to a section passed. The project dialog clears its own fragment and returns focus when closed.
- Small screens keep the social links separate from the work button. The header allows more room for enlarged text. The printed email wraps inside the paper. The 20px minimum-font test checks both header states.
- The header has a lighter orange gradient. In Chrome, sampled navigation and résumé contrast was at least 4.65∶1. The desktop availability and role samples at 1440×900 were about 5.0∶1 and 5.6∶1. The work count passed the expanded axe checks.
- Projects, services and technologies render into the built HTML. The menu and project index have native link fallbacks. All eight live routes returned 200 with the email readable and its link usable when scripts were disabled. Cloudflare’s email rewriting is disabled for the public contact markup.
- Rejected playback resets the button, stale play requests cannot undo a later retry, and enabling reduced motion cancels active entrances. Animation timings are unchanged.
- Case generation now uses an HTML parser, checks required elements, uses separate role and team fields and supplies the missing color. Project counts come from the data. The preview keeps indexing disabled. Production configuration and deployment instructions are in the [README](../README.md#hosting).

**Test record.** All 27 main tests and three browser suites passed locally. The layout sweep covered 720 combinations of route, viewport and engine. Short desktop Chrome samples reported 58–60 animation frame callbacks per second. An independent clean install produced identical build files and npm reported no known dependency vulnerabilities. The tunnel also passed the interactive navigation, Boba, replay, contact and download checks. Physical phones, desktop Safari, screen readers, the permanent host and a remote CI run remain outside this verification.

## Original review

16 December 2026 · Independent review of `e012a3b` and verification of the overscroll patch

**Verdict — ready for a preview. Hold a public launch.** Normal navigation worked across the eight pages. The most important issues are keyboard access to the mobile menu and an overlapping link that can send visitors to the wrong destination. Readability, resilience to script failures and the deployment configuration also need attention before launch.

## What changed

The only site change is vertical overscroll control. The [document](../src/style.css#L15) on every page now requests no vertical boundary effect. The [mobile menu](../src/studio.css#L1378) and [project dialog](../src/work.css#L455) use the same vertical policy and keep their existing horizontal containment. This also suppresses browser pull-to-refresh where supported. No touch event was cancelled. The design, content, animation code, durations and easing are unchanged.

The [new test](../tests/portfolio.test.mjs#L665) checks computed policies and simulates touch swipes on a 640×360 viewport. It covers the top of the homepage, normal scrolling, scrolling inside the open menu and dialog, and the bottom of a case study. Browser emulation cannot establish how every physical device paints a native rubber-band effect. Verify pulls at both ends on iOS Safari and Android Chrome before release.

## Findings to address before launch

1. **Keyboard navigation skips the mobile menu.** At 390×844, focus the menu button, press Enter and then Tab. Focus jumps to “View my work” and the menu closes. The [links precede the trigger](../index.html#L134) and the [focusout handler](../src/main.js#L22) closes the menu as focus leaves the header. Move keyboard focus to the first link when opening, keep subsequent links in order and return focus on Escape. Test forward and reverse navigation on the homepage and a case study.
2. **A GitHub link covers the primary action.** On 320×320 and 360×320 viewports the [short-screen layout](../src/style.css#L530) puts the social icons in a row. The first icon overlaps the button by about 41 and 6 CSS pixels respectively in Chrome. All three engines reproduced the overlap. At 320×320 a hit test 20px inside the right edge of “View my work” returned the GitHub link. Reserve separate space whenever the controls cannot fit. Check actual tap targets as well as their bounding boxes. [320px capture](evidence/hero-320.png)
3. **Text contrast needs attention.** On the 1440×900 hero, the reviewer sampled the gradient behind the text with the foreground hidden. The [availability text and role](../src/style.css#L275) measured about 2.55∶1 and 2.80∶1 at the sampled points. The mobile treatment measured above 11∶1 at 390×844. These are spot measurements, so recheck the full glyph area including shadows before adjusting the desktop treatment. Separately, axe found 3.85∶1 for the [Selected work count](../src/studio.css#L93) on the light background at widths 320, 390 and 768px, below its 4.5∶1 target at those sizes.
4. **Enlarged text collides or clips.** With Chrome’s minimum font size set to 20px, [Contact overlaps Resume](evidence/navigation-768.png) by 21px at 768×1024. On a 390×844 screen the [printed email](evidence/receipt-390.png) needs about 283px inside a 236px mask, hiding its domain. Give the [header](../src/style.css#L130) a content-sensitive breakpoint and allow the [receipt](../src/printer.css#L85) to wrap long fields. This test used a browser font preference, distinct from page zoom.
5. **Core homepage content depends on one script.** Blocking the module left zero of four [featured projects](../src/work.js#L21) and zero of five [service controls](../src/interactions.js#L44). The menu and All projects button were inert. With scripting enabled but the bundle missing, the [footer letters](../src/studio.css#L1349) remained out of view. Direct case URLs still served their main text. Generate core content and links in the HTML at build time, then attach the interactions. Publish HTML and hashed assets together and retain the prior assets during rollouts.

## Other reproducible issues

- **Playback refusal.** Simulating a rejected play request with no media error left the paused clip labelled “Pause clip”. A failed MP4 request did reset the label. Synchronize the [button](../src/interactions.js#L195) with actual playback and guard against a stale promise after a rapid pause.
- **Project dialog history.** Visit `/#all`, press Escape and refresh. The [initial hash check](../src/work.js#L55) opens the dialog again. Clear that fragment on dismissal while preserving browser history and returning focus to an appropriate control.
- **Motion preference changed during an entrance.** In Chrome the three [heading animations](../src/motion.js#L2) were still running 150ms after switching to reduced motion and had finished by 1.25s. Initial reduced-motion loads worked. Keep references to active entrances if immediate cancellation is required.

## Code and release assessment

- **Strengths.** The project separates content, case generation, interactions and serving. The cases are standalone HTML documents. The project stack checks available height before pinning, scroll updates are batched per animation frame, the photo trail reuses eight images, and the companion clears particles and pending work on stop. The contact printer reserves its space and the video pauses out of view.
- **Maintenance risks.** The [case generator](../src/case-page.js#L319) relies on exact HTML and regular expression replacements. A markup change can silently break route generation or navigation. The [role and team](../src/case-page.js#L282) depend on a separator in display text. Deployment Control Center emits an unused `--tint:undefined`. Featured totals are repeated in [HTML](../index.html#L267) and [JS](../src/work.js#L28). Prefer explicit fields, derived counts and assertions on each generated page. Interpolated HTML currently uses trusted local data. Escape external data before any future CMS integration.
- **Test gaps.** The checked-in suite uses Chromium. The homepage axe check runs after the viewport loop at its last desktop width, and the case study axe check covers only the first case. This explains why the mobile project count escaped the suite. Include the small-screen checks, keyboard path, font preference and additional engines in CI.
- **Hosting.** The [preview server](../server.mjs#L24) sends `noindex, nofollow` on every response. All eight tunnel routes also had indexing disabled. Keep that setting for previews. For a searchable release, use a stable hostname and check the final response headers. The ZIP contains static files only. Configure equivalent response headers, vCard delivery, video ranges and real 404 responses on the permanent host.
- **Contact and privacy.** The tunnel rewrites email links. With scripts disabled, the footer showed a protected placeholder and “Write to me” led to Cloudflare’s protection path. With scripts enabled, the address and mail link were restored. Check this behavior on the final host. Publish only the build output. The public résumé includes a phone number and email, so confirm those details are intended for public distribution.

## Verification record

- A separate reviewer checked the original code and tested all eight pages at 22 widths from 320 to 3440px in Chrome 158 with motion enabled. No broken internal links, missing fragment targets or horizontal page overflow were reported.
- The patched build passed 19 of 19 automated tests. A fresh install reproduced the original baseline. The final production build matched the test build byte for byte. Formatting checks passed and npm audit reported zero known dependency vulnerabilities at review time.
- The additional layout sweep used Chrome 158, Firefox 162 and Playwright WebKit 27.2 on Linux. Each engine covered the homepage and seven cases at 30 viewport sizes, or 720 page and viewport combinations. Checks included document overflow, selected element bounds, header spacing, cover insets, footer and printer geometry, image decoding and both workflow buttons. The short-screen overlap was the only flagged geometry issue in this default-font, reduced-motion sweep.
- With motion enabled at 390×844 and 1366×768 in all three engines, the opening cleared, the first project opened, case text appeared, the deployment replay delivered four log entries, the video played and paused offscreen, the receipt replayed and the footer settled. Touch emulation also navigated from the mobile menu through the project dialog into a case in every engine. The Chrome suite separately exercised Boba, edge fading, the project stack, keyboard return, service previews and variable footer weights.
- The [performance sampler](../tests/performance.mjs) measured 59–60 animation frame callbacks per second at 1366×768 in Chrome across six 1.6-second samples. The 95th percentile interval was 16.7–16.8ms. The longest observed interval was 33.4ms. These are short synthetic desktop samples, with no guarantee of sustained rendering speed on phones.
- Full-page Chrome comparisons at 390×844 and 1440×900 covered home, Deployment Control Center and Shopping Rewards with motion reduced. Five images were identical. One pixel differed on the desktop deployment page. All dimensions matched.
- Additional axe scans covered all eight pages at 390×844 and 1440×900. The project count was the only automated finding. Manual contrast sampling and keyboard tests found issues beyond those scans.
- All eight public URLs returned HTTP 200. The tunnel smoke test verified the updated overscroll policy, project navigation, Boba, replay, contact link, printer and downloaded vCard. The ZIP integrity check passed. Local tests also confirmed video range delivery and that private source files, master résumé and raw media were excluded from the served site.

**Remaining limits.** The browser checks used Linux automation. Physical iPhones and Android phones, desktop Safari, screen readers, extended use on low-power devices and the permanent hosting environment remain unverified. The checks establish observed behavior for this build and these scenarios.
