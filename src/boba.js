import "./boba.css";

const toggle = document.querySelector(".fish-toggle");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const layer = document.createElement("div");
layer.className = "boba-layer";
layer.setAttribute("aria-hidden", "true");
layer.innerHTML = `<div class="companion"></div>
  <div class="berry">
    <svg viewBox="0 0 20 20" shape-rendering="crispEdges">
      <g stroke="#211937" stroke-width="1.5">
        <path fill="#fe3c61" d="M3 7H6V5H14V7H17V13H15V15H13V17H11V19H9V17H7V15H5V13H3Z"/>
        <path fill="#77d64e" d="M4 3H8V5H9V2H12V5H16V7H12V9H8V7H4Z"/>
      </g>
      <path fill="#ffe16c" d="M5 9h2v2H5zM9 12h2v2H9zM13 9h2v2h-2z"/>
    </svg>
  </div>`;
const pet = layer.querySelector(".companion");
const sprite = toggle.querySelector("svg").cloneNode(true);
pet.append(sprite);
const berry = layer.querySelector(".berry");
const fruit = berry.firstElementChild;
document.body.append(layer);

let enabled = true;
try {
  // Preserve the preference of visitors who turned off the original koi.
  enabled = localStorage.getItem("koi") !== "off";
} catch {}

let frame, nap, sulk, last, x, y, targetX, targetY, facing;
// Missed strawberries make Boba hungry: each miss shrinks it a little and
// turns it one shade redder. Each strawberry it eats restores one shade.
const MAX_HUNGER = 5;
let hunger = 0;
function setHunger(level) {
  hunger = Math.max(0, Math.min(MAX_HUNGER, level));
  pet.style.setProperty("--hunger", hunger);
  pet.dataset.hunger = hunger;
}
let chasing = false;
let overControl = false;
function stop() {
  cancelAnimationFrame(frame);
  clearTimeout(nap);
  clearTimeout(sulk);
  sulk = null;
  frame = null;
  layer.hidden = true;
  chasing = false;
  document.documentElement.classList.remove("chasing-berry");
  layer
    .getAnimations({ subtree: true })
    .forEach((animation) => animation.cancel());
  layer.querySelectorAll(".boba-particle").forEach((el) => el.remove());
}

// The strawberry vanished before Boba could eat it.
function miss() {
  if (layer.hidden || !chasing || sulk) return stop();
  cancelAnimationFrame(frame);
  frame = null;
  chasing = false;
  document.documentElement.classList.remove("chasing-berry");
  berry.hidden = true;
  setHunger(hunger + 1);
  sprite.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-2px) rotate(-4deg)", offset: 0.2 },
      { transform: "translateX(2px) rotate(4deg)", offset: 0.4 },
      { transform: "translateX(-1px) rotate(-2deg)", offset: 0.6 },
      { transform: "translateX(0)" },
    ],
    { duration: 520, easing: "ease-in-out" },
  );
  // Let the visitor see Boba sulk before it swims away.
  sulk = setTimeout(stop, document.hidden ? 0 : 1100);
}

function sync() {
  stop();
  toggle.setAttribute("aria-pressed", enabled);
}
sync();
toggle.onclick = () => {
  enabled = !enabled;
  try {
    localStorage.setItem("koi", enabled ? "on" : "off");
  } catch {}
  sync();
};

function burst() {
  // One small spray of crumbs and two pixel hearts, anchored to the bite.
  const up = targetY > (overControl ? 84 : 58) ? -1 : 1;
  for (let i = 0; i < 8; i++) {
    const heart = i >= 6;
    const bit = document.createElement("i");
    bit.className = heart ? "boba-particle pixel-heart" : "boba-particle";
    if (!heart) bit.style.background = ["#ff4275", "#fff4c5", "#ffb546"][i % 3];
    const dx = heart ? (i === 6 ? -11 : 10) : Math.cos((i * Math.PI) / 3) * 21;
    const dy = heart
      ? up * (i === 6 ? 46 : 33)
      : Math.sin((i * Math.PI) / 3) * 18;
    const start = `translate(${targetX}px, ${targetY}px) translate(-50%,-50%)`;
    layer.append(bit);
    bit.animate(
      [
        { transform: start + " scale(.45)", opacity: 1 },
        {
          transform:
            start + ` translate(${dx * 0.75}px,${dy * 0.64}px) scale(1)`,
          opacity: 1,
          offset: 0.46,
        },
        {
          transform: start + ` translate(${dx}px,${dy}px) scale(.75)`,
          opacity: 0,
        },
      ],
      { duration: heart ? 820 : 370, easing: "ease-out" },
    ).onfinish = () => bit.remove();
  }
}

function eat() {
  chasing = false;
  document.documentElement.classList.remove("chasing-berry");
  const cut = facing === 1 ? "inset(0 0 0 54%)" : "inset(0 54% 0 0)";
  fruit.animate([{ clipPath: cut }, { clipPath: cut, scale: "0" }], {
    duration: 145,
  }).onfinish = () => {
    if (!chasing) berry.hidden = true;
  };
  sprite.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.19,.67)", offset: 0.27 },
      { transform: "scale(.9,1.24)", offset: 0.58 },
      { transform: "scale(1)" },
    ],
    { duration: 535, easing: "ease-in-out" },
  );
  burst();
  if (hunger) setHunger(hunger - 1);
  nap = setTimeout(() => pet.classList.add("resting"), 3600);
}

function swim(time) {
  frame = null;
  const dt = Math.max(0, Math.min(0.05, (time - last) / 1000));
  last = time;
  // The mouth is nine pixels ahead of the sprite's center. Back off after
  // the bite to keep the text or link under the pointer clear.
  const gap = chasing ? 9 : 34;
  const aimX = targetX - facing * gap;
  const retreat = overControl ? (targetY < 84 ? 28 : -28) : 0;
  const aimY = chasing
    ? targetY - 2
    : Math.max(21, Math.min(innerHeight - 21, targetY + retreat));
  const dx = aimX - x,
    dy = aimY - y;
  const k = 1 - Math.exp(-dt * (chasing ? 8.8 : 10));
  x += dx * k;
  y += dy * k;
  const tilt = Math.max(-16, Math.min(16, dy * 0.36));
  pet.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scaleX(${facing}) rotate(${tilt}deg)`;
  const distance = Math.hypot(dx, dy);
  if (chasing && distance < 2.5) eat();
  else if (!chasing && distance < 0.3) return;
  frame = requestAnimationFrame(swim);
}

function follow(event) {
  if (
    event.pointerType !== "mouse" ||
    !enabled ||
    still.matches ||
    (event.type === "pointermove" && event.buttons)
  ) {
    if (!layer.hidden) stop();
    return;
  }
  const { clientX: px, clientY: py } = event;
  const control = !!event.target.closest?.(
    "a,button,input,textarea,select,summary,[contenteditable]",
  );
  const tx = Math.max(10, Math.min(innerWidth - 10, px));
  const ty = control
    ? py + (py < 60 ? 24 : -24)
    : Math.max(10, Math.min(innerHeight - 10, py));
  if (
    !layer.hidden &&
    !chasing &&
    control === overControl &&
    event.type === "pointermove" &&
    Math.hypot(tx - targetX, ty - targetY) < 20
  )
    return;
  overControl = control;
  targetX = tx;
  targetY = ty;
  if (layer.hidden) {
    facing = tx < innerWidth / 2 ? -1 : 1;
    x = tx - facing * 88;
    y = ty + 12;
    layer.hidden = false;
  }
  if (tx < 64) facing = -1;
  else if (tx > innerWidth - 64) facing = 1;
  else if (Math.abs(tx - x) > 16) facing = tx > x ? 1 : -1;

  if (sulk) {
    clearTimeout(sulk);
    sulk = null;
  }
  if (!chasing) {
    clearTimeout(nap);
    pet.classList.remove("resting");
    fruit.getAnimations().forEach((animation) => animation.cancel());
    berry.hidden = false;
    chasing = true;
  }
  document.documentElement.classList.toggle("chasing-berry", !control);
  berry.style.transform = `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%)`;
  if (frame == null) {
    last = performance.now();
    frame = requestAnimationFrame(swim);
  }
}

for (const type of ["pointermove", "pointerdown"])
  document.addEventListener(type, follow, { passive: true });
for (const type of ["pointercancel", "dragstart"])
  document.addEventListener(type, stop);
// Leaving the window or tab takes the strawberry away before Boba eats it.
for (const type of ["pointerleave", "visibilitychange"])
  document.addEventListener(type, miss);
window.addEventListener("blur", miss);
window.addEventListener("resize", stop);
still.addEventListener("change", sync);

// Native dialogs render above the page, including its fixed overlays.
const dialogs = Array.from(document.querySelectorAll("dialog"));
if (dialogs.length) {
  const syncDialogLayer = () => {
    stop();
    const openDialog = dialogs.find((d) => d.open);
    (openDialog || document.body).append(layer);
    // Keep the contact form free of distractions while someone is typing.
    layer.style.visibility =
      openDialog?.id === "contact-dialog" ? "hidden" : "";
  };
  const observer = new MutationObserver(syncDialogLayer);
  dialogs.forEach((d) =>
    observer.observe(d, { attributes: true, attributeFilter: ["open"] }),
  );
}
