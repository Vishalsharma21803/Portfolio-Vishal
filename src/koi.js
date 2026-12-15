// Local coordinates run from the tail at -34 to the nose at +19.
// The tail lags behind the spine and the paired fins paddle independently.
const tau = Math.PI * 2;
const fin = new Path2D("M5 4 Q-1 19 -11 13 Q-8 6 0 4Z");
const body = new Path2D(
  "M19 0 C19 -6 11 -9 3 -9 S-12 -4 -20 -2 L-20 2 C-12 4 -6 9 3 9 S19 6 19 0",
);
const spots = new Path2D(
  "M7 -9 Q3 -4 8 -2 Q11 0 8 3 Q6 8 13 8 L21 4 L21 -8Z M-8 -10 C0 -10 5 -4 1 0 C-2 2 3 9 -8 9 Q-4 3 -10 2 Q-14 -2 -8 -10 M-21 -5 L-15 -4 Q-12 0 -17 5 H-21Z",
);
const tail = new Path2D(
  "M-17 0 C-23 -1 -25 -10 -36 -11 Q-33 -4 -28 0 Q-33 2 -36 11 Q-26 10 -17 0",
);
function dot(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function drawKoi(c, x, y, angle, size, phase, color = "#ff4619") {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.lineWidth = 0.85;
  c.strokeStyle = "#58290c99";
  c.save();
  c.translate(-17, 0);
  c.rotate(0.49 * Math.sin(phase - 0.8));
  c.translate(17, 0);
  c.fillStyle = "#fff2cf";
  c.fill(tail);
  c.stroke(tail);
  c.fillStyle = color;
  c.translate(-4, 0);
  c.scale(0.78, 0.68);
  c.fill(tail);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    c.rotate(0.24 * Math.cos(phase + side));
    c.fillStyle = "#ffc466";
    c.fill(fin);
    c.stroke(fin);
    c.restore();
  }
  c.transform(1, 0.13 * Math.sin(phase), 0, 1, 0, 0);
  c.fillStyle = "#fffcef";
  c.fill(body);
  c.stroke(body);
  c.save();
  c.clip(body);
  c.fillStyle = color;
  c.fill(spots);
  dot(c, 2, -4, 2.3, "#29211c");
  dot(c, -10, 2, 1.7, "#29211c");
  c.restore();
  for (const s of [-1, 1]) {
    dot(c, 13, 5 * s, 2.45, "#fff8ec");
    dot(c, 13.5, 5 * s, 1.75, "#18191d");
    dot(c, 14.1, 5 * s - 0.6, 0.56, "#fff");
  }
  c.restore();
}

const still = matchMedia("(prefers-reduced-motion: reduce)");

// Separate, viewport-gated pond. Food pulls the school away from its orbit.
function pond() {
  const button = document.querySelector(".pond");
  const canvas = button.querySelector("canvas"),
    c = canvas.getContext("2d");
  if (!c) return;
  const fish = ["#ff4715", "#282326", "#ff6119", "#a82d0b", "#252321"].map(
    (color, i) => ({ color, angle: (i * tau) / 5, x: 0, y: 0, heading: 0 }),
  );
  let width,
    height,
    visible = false,
    last = 0,
    elapsed = 0,
    raf,
    food;
  function resize() {
    const dpr = Math.min(devicePixelRatio, 1.6);
    width = button.clientWidth;
    height = button.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(0, true);
  }
  function draw(time, init = false) {
    const dt = Math.min(0.045, (time - last) / 1000);
    last = time;
    elapsed += dt;
    const scale = Math.min(width, height) / 460;
    c.clearRect(0, 0, width, height);
    if (food) {
      const age = elapsed - food.start;
      for (let i = 0; i < 6; i++) {
        dot(
          c,
          food.x + Math.cos(i * 2.4) * i * 4 * scale,
          food.y + Math.sin(i * 2.4) * i * 4 * scale,
          scale * 3,
          "#fffbd8",
        );
      }
      if (age > 2.4) food = null;
    }
    const cx = food?.x ?? width * 0.5,
      cy = food?.y ?? height * 0.5;
    for (let i = 0; i < 4; i++) {
      const t = (elapsed * 0.36 + i * 0.25) % 1;
      c.beginPath();
      c.arc(cx, cy, (15 + 275 * t) * scale, 0, tau);
      c.strokeStyle = "rgba(255,247,218," + 0.56 * (1 - t) + ")";
      c.lineWidth = 1.5;
      c.stroke();
    }
    fish.forEach((f, i) => {
      const a = f.angle + elapsed * 0.47;
      const rx = food
        ? scale * 40
        : width * (0.29 + 0.07 * Math.cos(elapsed * 0.8 + 2 * i));
      const ry = food
        ? scale * 40
        : height * (0.28 + 0.069 * Math.sin(elapsed * 0.9 + i));
      const x = cx + Math.cos(a) * rx,
        y = cy + Math.sin(a) * ry;
      if (init) {
        f.x = x;
        f.y = y;
        f.heading = a + Math.PI / 2;
      }
      const dx = x - f.x,
        dy = y - f.y;
      const delta = Math.atan2(dy, dx) - f.heading;
      if (Math.hypot(dx, dy) > 0.05)
        f.heading +=
          Math.atan2(Math.sin(delta), Math.cos(delta)) *
          (1 - Math.exp(-10 * dt));
      f.x += dx * (1 - Math.exp(-2.6 * dt));
      f.y += dy * (1 - Math.exp(-2.6 * dt));
      const s = scale * (i % 2 ? 1.5 : 2.1);
      c.save();
      c.shadowColor = "#621c0a42";
      c.shadowOffsetY = s * 5;
      drawKoi(c, f.x, f.y, f.heading, s, elapsed * 4.3 + i, f.color);
      c.restore();
    });
    if (!init && visible && !still.matches) raf = requestAnimationFrame(draw);
  }
  function run() {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden && !still.matches) {
      last = performance.now();
      raf = requestAnimationFrame(draw);
    } else if (still.matches) {
      food = null;
      draw(0, true);
    }
  }
  new ResizeObserver(resize).observe(button);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(button);
  document.addEventListener("visibilitychange", run);
  still.addEventListener("change", run);
  let timer;
  button.onclick = (e) => {
    const r = button.getBoundingClientRect();
    food = {
      x: e.detail ? e.clientX - r.left : width / 2,
      y: e.detail ? e.clientY - r.top : height / 2,
      start: elapsed,
    };
    button.querySelector("span").firstChild.textContent = "Yum! ";
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.querySelector("span").firstChild.textContent = "Feed the koi ";
      if (still.matches) {
        food = null;
        draw(0, true);
      }
    }, 2200);
    if (still.matches) draw(0, true);
  };
}
if (document.querySelector(".pond")) pond();
