import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { before, after, test } from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { createServer } from "../server.mjs";
import { work, pathFor } from "../src/projects.js";

const server = createServer("./.test-dist");
let root;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  root = "http://127.0.0.1:" + server.address().port;
});
after(() => server.close());

const sizes = [
  [320, 568],
  [360, 640],
  [375, 812],
  [390, 844],
  [393, 852],
  [412, 915],
  [430, 932],
  [320, 320],
  [360, 320],
  [568, 320],
  [640, 360],
  [667, 375],
  [740, 360],
  [760, 1024],
  [761, 1024],
  [768, 1024],
  [820, 1180],
  [844, 390],
  [900, 720],
  [901, 720],
  [960, 700],
  [1024, 768],
  [1050, 690],
  [1101, 750],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
];

// Runs inside the page. Ignore rounding differences of one CSS pixel.
function inspectLayout() {
  const issues = [];
  const rect = (selector) =>
    document.querySelector(selector).getBoundingClientRect();
  function check(a, b) {
    const first = rect(a),
      second = rect(b);
    if (
      Math.min(first.right, second.right) - Math.max(first.left, second.left) >
        1 &&
      Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) >
        1
    )
      issues.push(a + " overlaps " + b);
  }
  function checkWidths(selectors) {
    for (const el of document.querySelectorAll(selectors)) {
      if (el.scrollWidth > el.clientWidth + 2)
        issues.push((el.className || el.tagName) + " overflow");
    }
  }
  if (getComputedStyle(document.documentElement).overscrollBehaviorY !== "none")
    issues.push("overscroll");
  if (document.documentElement.scrollWidth > innerWidth + 1)
    issues.push("root overflow");
  checkWidths(
    "h1,h2,h3,.project,.description,.result,.wordmark,.receipt,.step,.skills button,.intro,.summary,.facts,.chapter,.timeline,.file,.about,.email,.footlinks,.next-grid,.outcome,.pipeline,.tags,.lead,.top,.availability,.columns,.invitation,.release-bar,.release-demo,.printer-controls,.tools,.timeline>div",
  );
  if (innerWidth > 760) {
    check("nav", ".resume");
    check(".brand", "nav");
  } else {
    check(".brand", ".resume");
    check(".resume", ".menu");
  }
  if (document.querySelector(".hero")) {
    check(".cta", ".socials");
    check(".intro p", ".socials");
    check(".intro", "h1");
    check("header", "h1");
    check(".paper-feed", ".printer-controls");
    check(".top .email", ".footlinks");
    for (const card of document.querySelectorAll(".project")) {
      const a = card.getBoundingClientRect(),
        cover = card.querySelector(".cover").getBoundingClientRect();
      const inset = innerWidth <= 900 ? 8 : 10;
      if (
        Math.abs(a.right - cover.right - inset) > 1 ||
        Math.abs(cover.top - a.top - inset) > 1
      )
        issues.push("card inset");
    }
  } else {
    for (const button of document.querySelectorAll(".scenes button")) {
      button.click();
      if (button.getAttribute("aria-pressed") !== "true")
        issues.push("workflow toggle");
      checkWidths(
        ".example:not([hidden]) :is(.phone,.browser,.sample-row,.screen-content,.side),.terminal,.log-view",
      );
    }
  }
  return issues;
}

for (const engine of [chromium, firefox, webkit]) {
  test(
    engine.name() + " responsive layout and keyboard navigation",
    async (t) => {
      const executablePath =
        process.env.CHROME_PATH ||
        (existsSync("/opt/google/chrome/chrome")
          ? "/opt/google/chrome/chrome"
          : undefined);
      const browser = await engine.launch(
        engine === chromium ? { executablePath } : {},
      );
      t.after(() => browser.close());
      const page = await browser.newPage({ reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("response", (res) => {
        if (res.status() >= 400) errors.push(res.url());
      });
      for (const path of ["/", ...work.map(pathFor)]) {
        await page.goto(root + path);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            [...document.images].map((img) => {
              img.loading = "eager";
              return img.decode();
            }),
          );
        });
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height });
          assert.deepEqual(
            await page.evaluate(inspectLayout),
            [],
            path + " at " + width + "×" + height,
          );
        }
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(root);
      await page.locator(".menu").press("Enter");
      await page.keyboard.press("Tab");
      assert.equal(await page.locator("nav a:focus").innerText(), "Services");
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".menu:focus").count(), 1);
      assert.deepEqual(errors, []);
    },
  );
}
