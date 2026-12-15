import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "../server.mjs";
import AxeBuilder from "@axe-core/playwright";

const server = createServer("./.test-dist");
let url, browser;
const browserPath =
  process.env.CHROME_PATH ||
  (existsSync("/opt/google/chrome/chrome")
    ? "/opt/google/chrome/chrome"
    : undefined);
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({
    executablePath: browserPath,
    args: ["--enable-unsafe-swiftshader"],
  });
});
after(async () => {
  server.close();
  await browser?.close();
});
async function visit(t, opts = {}) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  t.after(async () => {
    await ctx.close();
    assert.deepEqual(errors, []);
  });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

test("production assets and privacy boundary", async () => {
  for (const path of [
    "/vishal_sharma_master_resume.pdf",
    "/Images/",
    "/src/main.js",
    "/package.json",
    "/artwork/portrait.png",
  ]) {
    assert.equal((await fetch(url + path)).status, 404);
  }
  const pdf = await fetch(url + "/Vishal-Sharma-Resume.pdf");
  assert.equal(pdf.headers.get("content-type"), "application/pdf");
  assert.equal((await pdf.arrayBuffer()).byteLength, 67131);
  const clip = await fetch(url + "/turn.mp4", {
    headers: { Range: "bytes=0-499" },
  });
  assert.equal(clip.status, 206);
});
test("desktop navigation, download, intro links, and clipboard", async (t) => {
  const page = await visit(t, {
    permissions: ["clipboard-read", "clipboard-write"],
    reducedMotion: "reduce",
  });
  const download = page.waitForEvent("download");
  await page.click(".resume");
  assert.equal(
    (await download).suggestedFilename(),
    "Vishal-Sharma-Resume.pdf",
  );
  await page.click(".intro a");
  assert.equal(new URL(page.url()).hash, "#work");
  assert.equal(await page.locator(".project").count(), 4);
  assert.equal(await page.locator("#faq,[href='#faq']").count(), 0);
  for (const link of await page.locator(".columns a").all()) {
    const path = await link.getAttribute("href");
    const res = await fetch(url + path);
    assert.equal(res.status, 200);
    assert.ok(
      (await res.text()).includes(
        "<h1>" + (await link.innerText()).split(" ↗")[0] + "</h1>",
      ),
    );
  }
  await page.click(".email button");
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "vishal2003ggg@gmail.com",
  );
  assert.equal(await page.locator(".socials a").count(), 3);
  await page.click(".end a:last-child");
  assert.equal(await page.evaluate(() => scrollY), 0);
});
test("portrait clip, keyboard playback and pause off screen", async (t) => {
  const page = await visit(t);
  await page.click(".film");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.25,
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(() => document.querySelector("video").paused);
  await page.locator(".film").press("Enter");
  assert.equal(await page.getAttribute(".film", "aria-pressed"), "false");
});
test("mobile navigation, services and saving the contact with reduced motion", async (t) => {
  const page = await visit(t, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await page.tap(".menu");
  await page.tap('nav [href="#services"]');
  assert.equal(await page.locator("nav").isVisible(), false);
  assert.equal(new URL(page.url()).hash, "#services");
  await page.tap(".skills button:nth-child(2)");
  assert.match(await page.innerText(".preview"), /WebSockets/);
  await page.tap(".film");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.1,
  );
  await page.tap(".film");
  assert.equal(await page.locator("video").evaluate((v) => v.paused), true);
  const download = page.waitForEvent("download");
  await page.tap(".save-contact");
  const card = await download;
  assert.equal(card.suggestedFilename(), "Vishal-Sharma.vcf");
  const content = await readFile(await card.path(), "utf8");
  assert.match(content, /^BEGIN:VCARD\r\nVERSION:3.0\r\n/);
  assert.match(content, /FN:Vishal Sharma/);
  assert.match(content, /END:VCARD\r\n$/);
  const email = await page.innerText(".email a");
  assert.ok(content.includes("EMAIL;TYPE=INTERNET:" + email));
  assert.equal(
    await page.getAttribute(".invitation a", "href"),
    "mailto:" + email,
  );
  assert.ok((await page.innerText(".receipt")).includes(email));
  assert.equal(await page.isVisible(".reprint"), false);
  assert.equal(
    await page
      .locator(".receipt")
      .evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  assert.equal(await page.isVisible(".companion"), false);
  assert.equal(await page.locator("footer img,#contact img").count(), 0);
});
test("the contact printer feeds once, replays on tap or keyboard and stops with reduced motion", async (t) => {
  const page = await visit(t, {
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const printer = page.locator(".contact-printer");
  const idle = page.locator(".contact-printer:not(.printing):not(.waiting)");
  assert.equal(await page.locator(".pond").count(), 0);
  const card = await fetch(
    url + (await page.getAttribute(".save-contact", "href")),
  );
  assert.match(card.headers.get("content-type"), /^text\/vcard/);
  await printer.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await page.waitForSelector(".contact-printer.printing");
  // A translating parent introduces fractional rounding in getBoundingClientRect.
  // Compare the actual layout height before and after the feed.
  const height = () => printer.evaluate((el) => getComputedStyle(el).height);
  const during = await height();
  await idle.waitFor();
  assert.equal(await height(), during);
  const box = await page.locator(".printer-body").boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 3);
  await page.waitForSelector(".contact-printer.printing");
  await idle.waitFor();
  await page.locator(".reprint").press("Enter");
  await page.waitForSelector(".contact-printer.printing");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector(".reprint", { state: "hidden" });
  assert.equal(
    await page
      .locator(".receipt")
      .evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
});

test("Boba eats a strawberry, clears the pointer and remembers the header setting", async (t) => {
  const page = await visit(t);
  await page.mouse.move(100, 100);
  await page.waitForSelector(".companion");
  await page.mouse.move(840, 480, { steps: 6 });
  await page.waitForSelector(".berry");
  assert.equal(
    await page.locator(".companion svg").getAttribute("viewBox"),
    "0 0 44 30",
  );
  assert.equal(
    await page.evaluate(() => getComputedStyle(document.body).cursor),
    "none",
  );
  await page.waitForSelector(".pixel-heart");
  assert.equal(await page.locator(".pixel-heart").count(), 2);
  await page.waitForSelector(".berry", { state: "hidden" });
  assert.notEqual(
    await page.evaluate(() => getComputedStyle(document.body).cursor),
    "none",
  );
  await page.waitForFunction(() => {
    const box = document.querySelector(".companion").getBoundingClientRect();
    return (
      Math.abs(
        Math.hypot(box.x + box.width / 2 - 840, box.y + box.height / 2 - 480) -
          34,
      ) < 2
    );
  });
  assert.equal(
    await page
      .locator(".companion")
      .evaluate((el) => getComputedStyle(el).pointerEvents),
    "none",
  );
  await page.click(".fish-toggle");
  await page.mouse.move(230, 280);
  assert.equal(await page.isVisible(".companion"), false);
  await page.reload();
  assert.equal(
    await page.getAttribute(".fish-toggle", "aria-pressed"),
    "false",
  );
  await page.click(".fish-toggle");
  await page.mouse.move(400, 300);
  assert.equal(await page.isVisible(".companion"), true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(450, 310);
  assert.equal(await page.isVisible(".berry"), false);
  assert.equal(await page.locator("html.chasing-berry").count(), 0);
  await page.waitForSelector(".companion", { state: "hidden" });
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
    "auto",
  );
});
test("responsive layout and accessibility", async (t) => {
  const page = await visit(t, { reducedMotion: "reduce" });
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [640, 360],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const issues = await page.evaluate(() => {
      const result = [];
      for (const card of document.querySelectorAll(".project")) {
        const box = card.getBoundingClientRect();
        const art = card.querySelector(".cover").getBoundingClientRect();
        if (
          Math.abs(box.right - art.right - (innerWidth <= 900 ? 8 : 10)) > 1 ||
          Math.abs(box.top - art.top + (innerWidth <= 900 ? 8 : 10)) > 1
        )
          result.push("cover alignment");
        if (
          card.scrollWidth > card.clientWidth ||
          card.querySelector(".description").scrollWidth >
            card.querySelector(".description").clientWidth
        )
          result.push("card overflow");
      }
      if (
        document.querySelector(".wordmark").scrollWidth >
        document.querySelector(".wordmark").clientWidth + 1
      )
        result.push("footer clipping");
      if (document.body.scrollWidth > innerWidth) result.push("overflow");
      const rect = (s) => document.querySelector(s).getBoundingClientRect();
      const overlap = (a, b) =>
        a.x < b.right && a.right > b.x && a.top < b.bottom && a.bottom > b.top;
      if (overlap(rect(".paper-feed"), rect(".printer-controls")))
        result.push("printer controls");
      const paper = document.querySelector(".receipt");
      if (paper.scrollWidth > paper.clientWidth + 1)
        result.push("receipt clipping");
      if (overlap(rect(".intro"), rect(".socials")))
        result.push("social links");
      if (overlap(rect("h1"), rect(".intro"))) result.push("headline");
      if (rect("header").bottom > rect("h1").top + 2) result.push("header");
      return result;
    });
    assert.deepEqual(issues, [], width + "px " + issues);
  }
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await checkAccessibility(page);
  }
});
async function checkAccessibility(page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  );
}

test("services with hover and keyboard, project index and résumé links", async (t) => {
  const page = await visit(t, { reducedMotion: "reduce" });
  for (const [i, button] of (
    await page.locator(".skills button").all()
  ).entries()) {
    if (i % 2) await button.hover();
    else await button.focus();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    assert.ok(
      (await page.innerText(".preview")).includes("0" + (i + 1) + " / 05"),
    );
  }
  assert.equal(
    await page.getAttribute(".file .under", "href"),
    "/Vishal-Sharma-Resume.pdf",
  );
  assert.ok((await page.innerText(".local time")).length > 3);
  await page.click("#all");
  assert.equal(await page.locator(".index-row").count(), 7);
  await page.locator(".index-row").last().click();
  assert.equal(await page.innerText("h1"), "Electronics Store");
  await page.click(".following");
  assert.equal(await page.innerText("h1"), "Deployment Control Center");
  await page.click(".case-start a");
  assert.equal(await page.locator("dialog[open] .index-row").count(), 7);
  await page.keyboard.press("Escape");
  assert.equal(await page.isVisible("dialog"), false);
});
test("desktop project stack stays interactive in motion", async (t) => {
  const page = await visit(t);
  await page
    .locator("#work")
    .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
  for (const slide of await page.locator(".slide").all()) {
    await slide.evaluate((el) =>
      window.scrollTo({
        top: window.scrollY + el.getBoundingClientRect().top - 92,
        behavior: "instant",
      }),
    );
    const title = await slide.locator("h3").innerText();
    await slide.locator(".case-link").click();
    assert.equal(await page.innerText("h1"), title);
    await page.goBack();
    await page.waitForSelector(".project");
  }
});
test("keyboard users can return to an earlier pinned card", async (t) => {
  const page = await visit(t);
  await page.locator(".project .case-link").last().focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  assert.ok(
    await page.evaluate(() => {
      const first = document.querySelector(".project");
      const rect = first.getBoundingClientRect();
      return (
        first.contains(document.activeElement) &&
        first.contains(
          document.elementFromPoint(rect.left + 100, rect.bottom - 60),
        )
      );
    }),
  );
});

test("the project artwork opens the correct story on touch screens", async (t) => {
  const page = await visit(t, {
    viewport: { width: 375, height: 720 },
    isMobile: true,
    hasTouch: true,
  });
  const cover = page.locator(".project .rewards");
  await cover.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const box = await cover.boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForURL("**/works/shopping-rewards/");
  assert.equal(await page.innerText("h1"), "Shopping Rewards");
  await page.tap(".scenes button:last-child");
  assert.match(await page.innerText(".example:visible .caption"), /Firebase/);
  await page.tap(".menu");
  await page.tap('nav a[href="/#about"]');
  await page.waitForURL("**/#about");
  assert.equal(new URL(page.url()).hash, "#about");
});

test("following the hero link keeps the first case study accessible in a tall desktop viewport", async (t) => {
  const page = await visit(t, { viewport: { width: 1440, height: 900 } });
  await page.click(".cta");
  await page.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#work").getBoundingClientRect().top -
          (90 - innerWidth * 0.03),
      ) < 2,
  );
  await page.click(".project .case-link");
  assert.equal(await page.innerText("h1"), "Deployment Control Center");
});
test("case studies open directly, switch examples and fit phone, tablet and desktop screens", async (t) => {
  const page = await visit(t, { reducedMotion: "reduce" });
  await page.click("#all");
  const links = await page
    .locator(".index-row")
    .evaluateAll((rows) => rows.map((r) => r.href));
  for (const [i, link] of links.entries()) {
    await page.goto(link);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(
      await page.locator(".following").evaluate((a) => a.href),
      links[(i + 1) % links.length],
    );
    assert.equal(await page.locator(".opening").count(), 0);
    assert.equal(
      await page
        .locator(".banner")
        .first()
        .evaluate((img) => img.complete && img.naturalWidth > 0),
      true,
    );
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [640, 360],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      for (const btn of await page.locator(".scenes button").all()) {
        await btn.evaluate((el) => el.click());
        const issues = await page.evaluate(() => {
          const targets = document.querySelectorAll(
            "body, .case-study, .case-study h1,.chapter,.facts,.summary,.scenes,.example:not([hidden]) :is(.phone,.browser,.sample-row,.screen-content,.side),.next-grid,.wordmark",
          );
          return Array.from(targets)
            .filter((el) => el.scrollWidth > el.clientWidth + 1)
            .map((el) => el.className || el.tagName);
        });
        assert.deepEqual(issues, [], link + " at " + width + "px " + issues);
      }
    }
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await checkAccessibility(page);
    }
  }
});
test("number-free entrance and responsive variable-weight footer", async (t) => {
  const page = await visit(t);
  assert.doesNotMatch(await page.innerText(".opening"), /\d/);
  await page.waitForSelector(".opening", { state: "hidden" });
  const word = page.locator(".wordmark");
  // The settled word must never flash above the clip before entry.
  assert.ok(
    await word.evaluate((el) =>
      Array.from(el.children).every(
        (letter) =>
          letter.getBoundingClientRect().top >=
          el.getBoundingClientRect().bottom,
      ),
    ),
  );
  await word.scrollIntoViewIfNeeded();
  await page.waitForSelector(".wordmark.arrived");
  const transitions = await word.evaluate(async (el) => {
    const active = el.getAnimations({ subtree: true });
    await Promise.all(active.map((a) => a.finished));
    return active.map((a) => a.transitionProperty);
  });
  assert.deepEqual(transitions, Array(6).fill("transform"));
  await page.locator(".wordmark span").nth(2).hover();
  await page.waitForTimeout(400);
  assert.ok(
    await page.evaluate(() => {
      const w = document.querySelector(".wordmark");
      const weights = Array.from(w.children, (span) =>
        Number(getComputedStyle(span).fontWeight),
      );
      return (
        weights[2] > 700 &&
        weights.at(-1) < 400 &&
        w.scrollWidth <= w.clientWidth + 1
      );
    }),
  );
  await page.mouse.move(70, 80);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await word.scrollIntoViewIfNeeded();
  assert.equal(
    await word.evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
});

test("story headings rise on entry and the deployment replay shares progress with logs", async (t) => {
  const page = await visit(t);
  await page.goto(url + "/works/deployment-control-center/");
  assert.equal(await page.innerText("h1"), "Deployment Control Center");
  assert.equal(await page.locator("h1 .lift-word").count(), 3);
  const heading = page.locator(".chapter h2").last();
  await heading.evaluate((el) =>
    el.scrollIntoView({ behavior: "instant", block: "center" }),
  );
  await page.waitForFunction(
    () =>
      document.querySelector(".chapter + .chapter .lift-word").getAnimations()
        .length > 0,
  );
  await page.click(".scenes button:last-child");
  await page.click(".replay");
  await page.waitForSelector(".stage:first-child.running");
  await page.waitForSelector(".terminal .received");
  await page.click(".scenes button:first-child");
  assert.equal(await page.isVisible(".terminal .log-view"), false);
  await page.waitForSelector(".stage:last-child.done");
  await page.click(".scenes button:last-child");
  assert.equal(await page.locator(".terminal .received").count(), 4);
  assert.match(await page.innerText(".terminal"), /HTTP 200/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.isVisible(".replay"), false);
});

test("Boba stays in the header and process illustrations follow the four stages", async (t) => {
  const page = await visit(t);
  await page.waitForSelector(".opening", { state: "hidden" });
  assert.equal(await page.innerText("header .fish-toggle"), "Boba");
  assert.deepEqual(
    await page
      .locator(".step")
      .evaluateAll((steps) =>
        steps.map(
          (step) =>
            step.querySelector("img")?.getAttribute("src") ||
            step.querySelector("svg").getAttribute("class"),
        ),
      ),
    ["conversation", "/sketch.webp", "/release.webp", "launch"],
  );
  for (const width of [320, 375, 760, 761, 820, 1024, 1051, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const fits = await page.evaluate(() => {
      const rect = (sel) => document.querySelector(sel).getBoundingClientRect();
      const toggle = rect(".fish-toggle");
      return (
        rect(".logo").right <= toggle.left &&
        toggle.right < rect(innerWidth > 760 ? "nav" : ".resume").left &&
        rect(".resume").right <= innerWidth
      );
    });
    assert.ok(fits, "toggle fits at " + width);
  }
});

test("intro photos fade at every edge and finish fading on exit", async (t) => {
  const page = await visit(t);
  await page.goto(url + "/#intro");
  await page
    .locator("#intro")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const trail = page.locator("#intro .photo-trail");
  await trail.evaluate((el) =>
    Promise.all(Array.from(el.children, (img) => img.decode())),
  );
  const count = () =>
    trail.evaluate((el) => el.getAnimations({ subtree: true }).length);
  await page.mouse.move(150, 350);
  await page.mouse.move(940, 420, { steps: 12 });
  assert.ok((await count()) >= 3);
  const background = await trail.evaluate((layer) => {
    const style = getComputedStyle(layer);
    const xs = Array.from(layer.children, (img) =>
      parseFloat(img.style.left),
    ).sort((a, b) => a - b);
    return {
      behind: Number(style.zIndex) < 0,
      opacity: Number(style.opacity),
      masks: style.maskImage.match(/linear-gradient/g)?.length,
      composite: style.maskComposite,
      gap:
        (xs.at(-1) - xs[0]) /
        (xs.length - 1) /
        layer.firstElementChild.offsetWidth,
    };
  });
  assert.ok(
    background.behind && background.opacity > 0 && background.opacity <= 0.25,
  );
  assert.ok(background.gap > 0.4 && background.gap < 0.55);
  assert.equal(background.masks, 2);
  assert.match(background.composite, /intersect/);
  await page.mouse.move(34, 24);
  assert.ok((await count()) > 0);
  await trail.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
  );
  assert.equal(await count(), 0);
  await page.mouse.move(470, 400);
  assert.ok((await count()) > 0);
  await page.waitForFunction(
    () =>
      !document.querySelector(".photo-trail").getAnimations({ subtree: true })
        .length,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(650, 470);
  assert.equal(await count(), 0);
  await page.click(".columns a");
  assert.equal(new URL(page.url()).pathname, "/works/shopping-rewards/");
});

test("Boba stays on screen and keeps dialog and case study controls clickable", async (t) => {
  const page = await visit(t);
  await page.waitForSelector(".opening", { state: "hidden" });
  await page.mouse.move(2, 718);
  await page.waitForSelector(".berry", { state: "hidden" });
  await page.waitForFunction(() => {
    const box = document.querySelector(".companion").getBoundingClientRect();
    return box.left >= 0 && box.bottom <= innerHeight && box.right < 76;
  });
  await page.click("#all");
  await page.locator(".index-row").first().hover();
  await page.waitForSelector("dialog .berry");
  assert.equal(
    await page
      .locator(".index-row")
      .first()
      .evaluate((el) => getComputedStyle(el).cursor),
    "pointer",
  );
  await page.locator(".index-row").first().click();
  await page.waitForURL("**/works/deployment-control-center/");
  await page.mouse.move(465, 384);
  await page.waitForSelector(".companion");
  await page.waitForSelector(".pixel-heart");
  await page.waitForSelector(".companion.resting");
  await page.mouse.click(465, 384);
  await page.waitForSelector(".companion:not(.resting)");
  await page.waitForSelector(".berry");
  await page.mouse.down();
  await page.mouse.move(505, 392);
  await page.waitForSelector(".boba-layer", { state: "hidden" });
  await page.mouse.up();
  assert.equal(await page.locator("html.chasing-berry").count(), 0);
});

test("vertical overscroll is disabled without blocking normal page, menu or dialog scrolling", async (t) => {
  const page = await visit(t, {
    viewport: { width: 640, height: 360 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const policy = (selector) =>
    page
      .locator(selector)
      .evaluate((el) => getComputedStyle(el).overscrollBehaviorY);
  assert.equal(await policy("html"), "none");
  const touch = await page.context().newCDPSession(page);
  async function swipe(from, to) {
    const send = (type, y) =>
      touch.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: y == null ? [] : [{ x: 275, y }],
      });
    await send("touchStart", from);
    for (let i = 1; i <= 8; i++)
      await send("touchMove", from + ((to - from) * i) / 8);
    await send("touchEnd");
  }
  await swipe(120, 310);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.tap(".menu");
  assert.equal(await policy("nav"), "none");
  await swipe(310, 145);
  await page.waitForFunction(() => document.querySelector("nav").scrollTop > 0);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.tap(".menu");
  await swipe(310, 110);
  await page.waitForFunction(() => scrollY > 0);
  await page.tap("#all");
  assert.equal(await policy("dialog"), "none");
  await swipe(280, 105);
  await page.waitForFunction(
    () => document.querySelector("dialog").scrollTop > 0,
  );
  await page.goto(url + "/works/shopping-rewards/");
  assert.equal(await policy("html"), "none");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await swipe(290, 105);
  assert.ok(
    await page.evaluate(
      () =>
        Math.abs(
          scrollY + innerHeight - document.documentElement.scrollHeight,
        ) < 2,
    ),
  );
});

test("keyboard menu follows document order on home and case studies", async (t) => {
  const page = await visit(t, {
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  for (const path of ["/", "/works/cookeasy/"]) {
    await page.goto(url + path);
    await page.locator(".menu").press("Enter");
    const focused = () =>
      page.evaluate(() => document.activeElement.textContent.trim());
    assert.equal(await focused(), "Work");
    await page.keyboard.press("Tab");
    assert.equal(await focused(), "Services");
    await page.keyboard.press("Shift+Tab");
    assert.equal(await focused(), "Work");
    await page.keyboard.press("Shift+Tab");
    assert.ok(await page.locator(".menu:focus").count());
    await page.keyboard.press("Tab");
    assert.equal(await focused(), "Work");
    await page.keyboard.press("Escape");
    assert.ok(await page.locator(".menu:focus").count());
    assert.equal(await page.isVisible("nav"), false);
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    await page.waitForURL(url + "/#work");
  }
});

test("all projects clears only the dialog hash and restores focus", async (t) => {
  const page = await visit(t, { reducedMotion: "reduce" });
  await page.goto(url + "/?ref=case#all");
  await page.waitForSelector("dialog[open]");
  await page.keyboard.press("Escape");
  await page.waitForURL(url + "/?ref=case");
  await page.waitForSelector("#all:focus");
  await page.reload();
  assert.equal(await page.isVisible("dialog"), false);
  await page.goto(url + "/#work");
  await page.click("#all");
  await page.click("dialog .close");
  assert.equal(new URL(page.url()).hash, "#work");
});

test("a blocked module leaves usable navigation, projects, services and contact", async (t) => {
  const page = await visit(t, { viewport: { width: 390, height: 844 } });
  await page.route("**/*.js", (r) => r.abort());
  await page.reload();
  await page.waitForSelector(".opening", { state: "hidden" });
  assert.equal(await page.locator(".project .case-link").count(), 4);
  assert.equal(await page.locator(".skills a").count(), 5);
  assert.equal(await page.locator(".tools span").count(), 8);
  assert.equal(
    await page
      .locator(".wordmark span")
      .first()
      .evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  assert.equal(
    await page.getAttribute(".invitation a", "href"),
    "mailto:" + (await page.innerText(".email a")),
  );
  await page.click("header > .nav-fallback");
  await page.click('nav [href="#work"]');
  await page.click("#all");
  await page.waitForSelector("#project-list .index-row");
  assert.equal(await page.locator(".index-row:visible").count(), 7);
  await page.locator(".index-row").first().click();
  assert.equal(await page.innerText("h1"), "Deployment Control Center");
  await page.click(".case-start a");
  await page.waitForSelector("#project-list .index-row");
  await page.locator(".skills a").first().click();
  assert.equal(await page.innerText("h1"), "Shopping Rewards");
});

test("rejected playback resets the label and a stale rejection cannot cancel a retry", async (t) => {
  const page = await visit(t, { reducedMotion: "reduce" });
  await page.evaluate(() => {
    const video = document.querySelector("video");
    video.play = () =>
      Promise.reject(new DOMException("Denied", "NotAllowedError"));
  });
  await page.click(".film");
  await page.waitForFunction(
    () =>
      document.querySelector(".film").getAttribute("aria-pressed") === "false",
  );
  assert.equal(
    await page.getAttribute(".film", "aria-label"),
    "Play clip of Vishal",
  );
  assert.equal(await page.innerText(".film b"), "Play clip");
  await page.evaluate(() => {
    const video = document.querySelector("video");
    const toggle = document.querySelector(".film");
    let fail;
    video.play = () =>
      new Promise((_, reject) => {
        fail = reject;
      });
    toggle.click();
    toggle.click();
    delete video.play;
    toggle.click();
    fail(new DOMException("Interrupted", "AbortError"));
  });
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.1,
  );
  assert.equal(await page.getAttribute(".film", "aria-pressed"), "true");
});

test("enabling reduced motion immediately cancels active story entrances", async (t) => {
  const page = await visit(t);
  await page.goto(url + "/works/deployment-control-center/");
  await page.waitForFunction(
    () =>
      document.querySelector("h1").getAnimations({ subtree: true }).length > 0,
  );
  // Hold the animations so the assertion cannot pass by waiting out the duration.
  await page.evaluate(() =>
    document
      .querySelector("h1")
      .getAnimations({ subtree: true })
      .forEach((a) => a.pause()),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () =>
      document.querySelector("h1").getAnimations({ subtree: true }).length ===
      0,
  );
  assert.ok(
    await page
      .locator(".lift-word")
      .evaluateAll((els) =>
        els.every((el) => getComputedStyle(el).opacity === "1"),
      ),
  );
});

test("short screens keep the work button clickable across its width", async (t) => {
  const page = await visit(t, { reducedMotion: "reduce" });
  for (const width of [320, 360, 375, 390, 430, 460, 568]) {
    await page.setViewportSize({ width, height: 320 });
    await page.locator(".cta").scrollIntoViewIfNeeded();
    assert.ok(
      await page.locator(".cta").evaluate((a) => {
        const box = a.getBoundingClientRect();
        return [box.x + 10, box.right - 20, box.right - 5].every((x) =>
          a.contains(document.elementFromPoint(x, box.y + box.height / 2)),
        );
      }),
      width + "px button",
    );
    await page.locator(".cta").click();
    assert.equal(new URL(page.url()).hash, "#work");
    await page.goto(url + "/#home");
  }
});

test("20px minimum font size preserves the header and receipt", async (t) => {
  const big = await chromium.launch({
    executablePath: browserPath,
    args: ["--blink-settings=minimumFontSize=20"],
  });
  t.after(() => big.close());
  const page = await big.newPage({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [761, 1024],
    [768, 1024],
    [844, 390],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    for (const selector of ["#home", "#contact"]) {
      await page.locator(selector).evaluate((el) => el.scrollIntoView());
      await page.waitForFunction(
        (compact) =>
          document.querySelector("header").classList.contains("compact") ===
          compact,
        selector === "#contact",
      );
      const issues = await page.evaluate(() => {
        const result = [];
        const boxes = [
          ...document.querySelectorAll(".brand, nav, .resume, .menu"),
        ]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width);
        for (const [i, b] of boxes.entries()) {
          if (b.x < 0 || b.right > innerWidth || b.x < boxes[i - 1]?.right)
            result.push("navigation");
        }
        const paper = document.querySelector(".receipt");
        if (paper.scrollWidth > paper.clientWidth + 1) result.push("receipt");
        return result;
      });
      assert.deepEqual(issues, [], width + " " + selector);
    }
  }
});

test("preview pages discourage indexing, production pages permit it", async (t) => {
  for (const production of [true, false]) {
    const instance = createServer("./.test-dist", { production });
    await new Promise((resolve) => instance.listen(0, "127.0.0.1", resolve));
    t.after(() => instance.close());
    const res = await fetch("http://127.0.0.1:" + instance.address().port, {
      method: "HEAD",
    });
    assert.equal(
      res.headers.get("x-robots-tag"),
      production ? null : "noindex, nofollow",
    );
  }
});
