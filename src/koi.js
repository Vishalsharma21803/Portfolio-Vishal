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

// The small companion has a side profile so its expressions read at cursor size.
const shapes = {
  fan: "M-13 0C-22 -7 -31 -17 -29 -5Q-29 -2 -26 0C-34 13 -25 14 -13 0Z",
  crest: "M-10 -9Q-12 -19 -5 -16Q1 -22 7 -11Z",
  belly: "M-17 0C-11 -16 8 -18 16 -8C24 2 16 13 3 13Q-10 13 -17 0Z",
  cream: "M-18 -1Q-6 12 21 5L19 17H-18Z",
  stripe: "M-8 -13Q-12 0 -6 12L1 13Q-5 -1 3 -14Z",
  flipper: "M1 4Q-11 0 -10 8Q-7 14 1 4Z",
  grin: "M13 3Q15 6 17 2",
  happy: "M6 0Q9 -5 12 0",
  sleep: "M6 -1Q9 2 12 -1",
  heart: "M0 5C-12 -2 -4 -9 0 -4C4 -9 12 -2 0 5Z",
};
for (const key in shapes) shapes[key] = new Path2D(shapes[key]);
function cartoon(c, heading, phase, age, tap, time) {
  const ink = "#432734",
    tangerine = "#ff7227";
  const sleepy = age > 4800;
  const joy = tap < 0.8;
  const blink = time % 3550 < 118;
  const facing = Math.cos(heading);
  const pitch = Math.asin(Math.sin(heading)) * 0.9;
  const bounce = joy ? Math.sin((tap / 0.8) * Math.PI) : 0;
  const wag = Math.sin(phase);
  function paint(path, color, outline = true) {
    c.fillStyle = color;
    c.fill(path);
    if (outline) {
      c.strokeStyle = ink;
      c.stroke(path);
    }
  }
  c.save();
  c.translate(56, 56 - bounce * 6);
  c.lineWidth = 1.48;
  c.lineCap = "round";
  c.lineJoin = "round";
  // Keep the fish upright on leftward turns, with a little banking on climbs.
  c.scale(facing < 0 ? -1 : 1, 1);
  c.rotate(pitch + wag * 0.052 - bounce * 0.38);
  c.scale(0.98 + bounce * 0.08, 0.98 + Math.sin(phase * 0.52) * 0.032);
  c.save();
  c.translate(-14, 0);
  c.rotate(wag * 0.39);
  c.scale(0.92 + 0.12 * Math.cos(phase), 1);
  c.translate(14, 0);
  paint(shapes.fan, "#ff9841");
  c.strokeStyle = "#c84218";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(-20, 0);
  c.lineTo(-25, -4);
  c.moveTo(-20, 0);
  c.lineTo(-25, 4);
  c.stroke();
  c.restore();
  paint(shapes.crest, "#ffc347");
  paint(shapes.belly, tangerine);
  c.save();
  c.clip(shapes.belly);
  paint(shapes.cream, "#fff2ca", false);
  paint(shapes.stripe, "#fff9e8", false);
  c.beginPath();
  c.ellipse(-1, -10, 6, 1.4, -0.17, 0, tau);
  c.fillStyle = "#fff9db9e";
  c.fill();
  c.restore();
  c.strokeStyle = ink;
  c.stroke(shapes.belly);
  c.save();
  c.translate(1, 4);
  c.rotate(0.42 * Math.sin(phase + 0.8));
  c.translate(-1, -4);
  paint(shapes.flipper, "#ffbd4c");
  c.restore();
  c.beginPath();
  c.ellipse(5.3, 4.4, 3.4, 1.9, 0, 0, tau);
  c.fillStyle = "#f94c51";
  c.fill();
  c.strokeStyle = "#301929";
  c.lineWidth = 1.72;
  if (sleepy || blink || joy) c.stroke(joy ? shapes.happy : shapes.sleep);
  else {
    dot(c, 9, -1.8, 5.1, "#ffefd7");
    dot(c, 9.5, -1.65, 4.15, "#291d2b");
    dot(c, 10.8, -3.2, 1.38, "white");
    dot(c, 8.3, 0.2, 0.72, "#fff7d9");
  }
  if (sleepy) dot(c, 15, 3, 1.4, ink);
  else c.stroke(shapes.grin);
  c.restore();
  if (tap < 1) {
    c.save();
    c.translate(55 + 6 * Math.sin(tap * 5), 31 - 20 * tap);
    c.scale(1 + tap * 0.36, 1 + tap * 0.36);
    c.globalAlpha = Math.min(1, 3 - 3 * tap);
    c.lineWidth = 1.25;
    c.strokeStyle = "white";
    c.fillStyle = "#fe3060";
    c.fill(shapes.heart);
    c.stroke(shapes.heart);
    c.restore();
  } else if (sleepy) {
    c.save();
    c.fillStyle = ink;
    c.strokeStyle = "white";
    c.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const t = (time / 2200 + i * 0.5) % 1;
      c.globalAlpha = Math.sin(t * Math.PI);
      c.font = "bold " + (8 + t * 6) + "px sans-serif";
      c.strokeText("z", 57 + t * 9, 32 - 21 * t);
      c.fillText("z", 57 + t * 9, 32 - 21 * t);
    }
    c.restore();
  }
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
function companion() {
  const toggle = document.querySelector(".fish-toggle");
  const canvas = document.createElement("canvas");
  canvas.className = "companion";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = canvas.height = 224;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(2, 2);
  document.body.append(canvas);
  let on = true;
  try {
    on = localStorage.getItem("koi") !== "off";
  } catch {}
  let x,
    y,
    tx,
    ty,
    heading = 0,
    phase = 0,
    last,
    lastMove = 0,
    lastTap = -Infinity,
    frameId,
    burst = -1,
    travelling = false;
  function stop() {
    cancelAnimationFrame(frameId);
    frameId = null;
    canvas.hidden = true;
  }
  function sync() {
    stop();
    if (toggle) toggle.setAttribute("aria-pressed", on);
  }
  sync();
  if (toggle)
    toggle.onclick = () => {
      on = !on;
      try {
        localStorage.setItem("koi", on ? "on" : "off");
      } catch {}
      sync();
    };
  function swim(time) {
    const dt = Math.max(0, Math.min(0.048, (time - last) / 1000));
    last = time;
    canvas.classList.toggle("resting", time - lastMove > 1950);
    const dx = tx - x,
      dy = ty - y,
      d = Math.hypot(dx, dy);
    const desired = Math.atan2(dy, dx);
    const gap = desired - heading;
    if (d > 1)
      heading +=
        Math.atan2(Math.sin(gap), Math.cos(gap)) * (1 - Math.exp(-dt * 16));
    // Maintain a small clearance around the native pointer even over links.
    const advance = (d - 30) * (1 - Math.exp(-dt * 9));
    x += advance * Math.cos(desired);
    y += advance * Math.sin(desired);
    if (d > 66) travelling = true;
    if (travelling && d < 33) {
      travelling = false;
      burst = 0;
    }
    phase += dt * (4.6 + Math.min(12, Math.abs(d - 30) * 0.09));
    const bob = Math.sin(time * 0.003) * 1.8;
    canvas.style.transform =
      "translate3d(" + (x - 56) + "px," + (y - 56 + bob) + "px,0)";
    ctx.clearRect(0, 0, 112, 112);
    cartoon(
      ctx,
      heading,
      phase,
      time - lastMove,
      (time - lastTap) / 1000,
      time,
    );
    if (burst >= 0) {
      for (let i = 0; i < 3; i++) {
        const t = burst - i * 0.16;
        if (t < 0 || t > 1) continue;
        const bx =
          56 + (18 + t * 9) * Math.cos(heading) + Math.sin(6 * t + i) * 3;
        const by = 56 + (18 + t * 9) * Math.sin(heading) - t * 22;
        ctx.globalAlpha = 1 - t * t;
        dot(ctx, bx, by, 1 + 3 * t, "#ffffffee");
        ctx.strokeStyle = "#2b635f";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      burst += dt * 1.32;
      if (burst > 1.32) burst = -1;
    }
    frameId = requestAnimationFrame(swim);
  }
  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || !on || still.matches) {
        stop();
        return;
      }
      tx = e.clientX;
      ty = e.clientY;
      lastMove = performance.now();
      if (frameId == null) {
        heading = tx < innerWidth / 2 ? Math.PI : 0;
        x = tx - 88 * Math.cos(heading);
        y = ty + 12;
        last = performance.now();
        canvas.hidden = false;
        frameId = requestAnimationFrame(swim);
      }
    },
    { passive: true },
  );
  document.addEventListener("pointerdown", () => {
    lastMove = lastTap = performance.now();
    burst = 0;
  });
  document.addEventListener("pointerleave", stop);
  document.addEventListener("visibilitychange", stop);
  window.addEventListener("blur", stop);
  still.addEventListener("change", sync);
  // A native dialog occupies its own top layer.
  const dialog = document.querySelector("dialog");
  if (dialog)
    new MutationObserver(() => {
      (dialog.open ? dialog : document.body).append(canvas);
    }).observe(dialog, { attributes: true, attributeFilter: ["open"] });
}

companion();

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
