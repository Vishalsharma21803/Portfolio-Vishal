import { existsSync } from "node:fs";
import { chromium } from "playwright";
import { createServer } from "../server.mjs";
const server = createServer("./.test-dist");
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    (existsSync("/opt/google/chrome/chrome")
      ? "/opt/google/chrome/chrome"
      : undefined),
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
page.on("console", (msg) => {
  if (msg.type() === "error") console.log(msg.text());
});
await page.goto("http://127.0.0.1:" + server.address().port);
for (const id of ["home", "intro", "work", "video", "contact", "footer"]) {
  if (id === "video") await page.click(".film");
  else if (id === "footer")
    await page.locator(".wordmark").scrollIntoViewIfNeeded();
  else
    await page.evaluate(
      (id) =>
        document.getElementById(id).scrollIntoView({ behavior: "instant" }),
      id,
    );
  await page.waitForTimeout(id === "footer" ? 1150 : 800);
  console.log(
    id,
    await page.evaluate(
      (section) =>
        new Promise((resolve) => {
          let start, last;
          const y = scrollY;
          const times = [];
          const target =
            section === "footer"
              ? document.querySelector(".wordmark")
              : section === "intro"
                ? document.getElementById("intro")
                : document;
          const mid =
            section === "footer"
              ? target.getBoundingClientRect().top + target.clientHeight / 2
              : 380;
          requestAnimationFrame(function tick(now) {
            start ??= now;
            const t = (now - start) / 1000;
            target.dispatchEvent(
              new PointerEvent("pointermove", {
                pointerType: "mouse",
                bubbles: true,
                clientX: 680 + 440 * Math.sin(t * 4),
                clientY:
                  mid + (section === "footer" ? 35 : 190) * Math.cos(t * 6),
              }),
            );
            if (section === "work")
              scrollTo({ top: y + 900 * t, behavior: "instant" });
            if (last) times.push(now - last);
            last = now;
            if (now - start < 1600) requestAnimationFrame(tick);
            else {
              times.sort((a, b) => a - b);
              resolve({
                fps: Math.round((times.length * 1000) / (now - start)),
                p95: times[Math.floor(times.length * 0.95)],
                max: times.at(-1),
              });
            }
          });
        }),
      id,
    ),
  );
}
await browser.close();
server.close();
