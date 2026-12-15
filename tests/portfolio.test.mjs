import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { createServer } from "../server.mjs";
import AxeBuilder from "@axe-core/playwright";

const server = createServer("./.test-dist");
let url, browser;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      (existsSync("/opt/google/chrome/chrome")
        ? "/opt/google/chrome/chrome"
        : undefined),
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
test("desktop navigation, download, dialogs, experience and clipboard", async (t) => {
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
  assert.equal(await page.locator(".project").count(), 3);
  for (const card of await page.locator(".project").all()) {
    const title = await card.locator("h3").innerText();
    await card.click();
    assert.equal(await page.locator("dialog:visible h3").innerText(), title);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog").isVisible(), false);
  }
  for (const row of await page.locator("details").all()) {
    const old = await row.evaluate((el) => el.open);
    await row.locator("summary").click();
    assert.equal(await row.evaluate((el) => el.open), !old);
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
test("WebGL, drag, keyboard, and video pause off screen", async (t) => {
  const page = await visit(t);
  await page
    .locator("#about")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await page.waitForSelector(".badge.ready canvas");
  const badge = page.locator(".badge");
  const { x, y, width, height } = await badge.boundingBox();
  await page.mouse.move(x + width * 0.45, y + height * 0.55);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.72, y + height * 0.55, { steps: 8 });
  await page.mouse.up();
  assert.equal(await badge.getAttribute("aria-pressed"), "true");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.25,
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(() => document.querySelector("video").paused);
  await badge.press("Enter");
  assert.equal(await badge.getAttribute("aria-pressed"), "false");
});
test("mobile menu and touch interactions", async (t) => {
  const page = await visit(t, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await page.tap(".menu");
  await page.tap('nav [href="#about"]');
  assert.equal(await page.locator("nav").isVisible(), false);
  assert.equal(new URL(page.url()).hash, "#about");
  await page.tap(".badge");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.1,
  );
  await page.tap(".badge");
  assert.equal(await page.locator("video").evaluate((v) => v.paused), true);
});
test("non-WebGL fallback and reduced motion", async (t) => {
  const page = await visit(t, { reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith("webgl") ? null : get.call(this, type, ...args);
    };
  });
  await page.reload();
  await page.click(".badge");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.1,
  );
  assert.equal(await page.isVisible("video"), true);
  await page.click(".badge");
  assert.equal(await page.isVisible(".fallback"), true);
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
      if (document.body.scrollWidth > innerWidth) result.push("overflow");
      const rect = (s) => document.querySelector(s).getBoundingClientRect();
      const overlap = (a, b) =>
        a.x < b.right && a.right > b.x && a.top < b.bottom && a.bottom > b.top;
      if (overlap(rect(".intro"), rect(".socials")))
        result.push("social links");
      if (overlap(rect("h1"), rect(".intro"))) result.push("headline");
      if (rect("header").bottom > rect("h1").top + 2) result.push("header");
      return result;
    });
    assert.deepEqual(issues, [], width + "px " + issues);
  }
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  );
});

test("toolkit controls, floating navigation and résumé preview", async (t) => {
  const page = await visit(t, {
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await page.locator("#toolkit").scrollIntoViewIfNeeded();
  for (const [name, tech] of [
    ["Backend", "PostgreSQL"],
    ["Cloud & DevOps", "Docker"],
    ["Frontend", "React"],
  ]) {
    const button = page.getByRole("button", { name, exact: true });
    await button.tap();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    assert.ok((await page.locator(".tool-list").innerText()).includes(tech));
  }
  await page.tap('.dock [href="#work"]');
  assert.ok(
    await page.evaluate(
      () =>
        document.querySelector("#work-heading").getBoundingClientRect().top >
        document.querySelector(".dock").getBoundingClientRect().bottom,
    ),
  );
  await page.tap('.dock [href="#experience"]');
  await page.tap("details:nth-child(2) summary");
  assert.equal(await page.locator("details[open]").count(), 1);
  assert.equal(
    await page.locator(".stub a:last-child").getAttribute("href"),
    "/Vishal-Sharma-Resume.pdf",
  );
  assert.ok((await page.locator(".local time").innerText()).length > 3);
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
    await slide.locator("button").click();
    assert.ok(await page.locator("dialog").isVisible());
    await page.click("dialog button");
  }
});
test("keyboard users can return to an earlier pinned card", async (t) => {
  const page = await visit(t);
  await page.locator(".project").last().focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  assert.ok(
    await page.evaluate(() => {
      const first = document.querySelector(".project");
      const rect = first.getBoundingClientRect();
      return (
        document.activeElement === first &&
        first.contains(
          document.elementFromPoint(rect.left + 100, rect.bottom - 60),
        )
      );
    }),
  );
});
