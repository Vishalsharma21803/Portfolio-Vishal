import "./boba.js";
import { initWork } from "./work.js";
import { initHome } from "./interactions.js";
import { initContactForm } from "./contact-form.js";
import "./case.css";
import { revealStories, releaseDemo } from "./motion.js";
const select = (query) => document.querySelector(query);
if (document.querySelector(".hero")) {
  initWork();
  initHome();
  initContactForm();
} else {
  const tabs = document.querySelectorAll(".scenes button");
  const screens = document.querySelectorAll(".example");
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        select(".release-demo")?.classList.toggle("logs-open", i === 1);
        tabs.forEach((t, n) => t.setAttribute("aria-pressed", i === n));
        screens.forEach((panel, n) => (panel.hidden = i !== n));
      }),
  );
}
const menu = select(".menu");
const nav = select("nav");
const mobile = matchMedia("(max-width: 760px)");
// Keep the links immediately after the mobile trigger in keyboard order.
function placeMenu() {
  setMenu(false);
  if (mobile.matches) menu.after(nav);
  else select(".resume").before(nav);
}
placeMenu();
mobile.addEventListener("change", placeMenu);
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menu.onclick = (event) => {
  const open = !nav.classList.contains("open");
  setMenu(open);
  if (open && event.detail === 0) nav.querySelector("a").focus();
};
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
select("header").addEventListener("focusout", (e) => {
  if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});

document
  .querySelectorAll("[data-year]")
  .forEach((node) => (node.textContent = new Date().getFullYear()));

let copyTimer;
select(".email button").onclick = async () => {
  const status = select("[role=status]");
  try {
    await navigator.clipboard.writeText(select(".email a").textContent);
    status.textContent = "Email copied!";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(select(".email a"));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    status.textContent = "Email selected for copying";
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => (status.textContent = ""), 2500);
};

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
revealStories(reduced);
if (select(".release-demo")) releaseDemo(select(".release-demo"), reduced);
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.remove("awaiting");
        reveal.unobserve(entry.target);
      }
  },
  { rootMargin: "0px 0px 50px" },
);
document.querySelectorAll(".reveal").forEach((node) => {
  node.classList.add("awaiting");
  reveal.observe(node);
});

if (select(".hero")) initHero();
function initHero() {
  const hero = select(".hero"),
    portrait = select(".portrait"),
    title = select("h1");
  let x = 0,
    target = 0,
    frame;
  function renderHero() {
    frame = null;
    if (reduced.matches) {
      portrait.style.transform = title.style.transform = "";
      return;
    }
    const scroll = Math.min(scrollY, innerHeight * 1.3);
    x += (target - x) * 0.085;
    portrait.style.transform = `translate3d(${x}px,${scroll * 0.06}px,0)`;
    title.style.transform = `translate3d(${-x * 0.55}px,${scroll * 0.23}px,0)`;
    if (Math.abs(target - x) > 0.05) update();
  }
  function update() {
    frame ??= requestAnimationFrame(renderHero);
  }
  hero.onpointermove = (e) => {
    if (e.pointerType !== "mouse" || innerWidth < 761) return;
    target = (e.clientX / innerWidth - 0.5) * 24;
    update();
  };
  hero.onpointerleave = () => {
    target = 0;
    update();
  };
  addEventListener("scroll", update, { passive: true });
  reduced.addEventListener("change", update);
  update();
}
const opening = select(".opening");
if (opening) {
  const clear = () => opening.remove();
  if (location.hash || reduced.matches) clear();
  else {
    opening.addEventListener("animationend", (event) => {
      if (event.animationName === "curtain") opening.hidden = true;
    });
    for (const event of ["pointerdown", "keydown", "wheel", "touchstart"])
      addEventListener(event, clear, { once: true, passive: true });
  }
}

const word = select(".wordmark");
const letters = Array.from(word.children);
word.classList.add("pending");
const revealName = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  revealName.disconnect();
  word.classList.add("arrived");
  // Let the entire stagger finish before responding to the pointer.
  const entrance = word.getAnimations({ subtree: true });
  Promise.allSettled(entrance.map((animation) => animation.finished)).then(
    initWeights,
  );
});
revealName.observe(word);
document.documentElement.classList.add("enhanced");

function initWeights() {
  const base = Number(getComputedStyle(word).fontWeight);
  const weights = letters.map(() => base);
  let bounds, centers, position, frame, last;
  window.addEventListener("resize", () => {
    bounds = centers = null;
  });
  function paint(now) {
    frame = null;
    const dt = Math.max(0, Math.min(50, now - last));
    last = now;
    const amount = 1 - Math.exp(-dt / 72);
    let moving = false;
    letters.forEach((letter, i) => {
      let target = base;
      if (position != null) {
        const distance = (centers[i] - position) * 4.6;
        target = Math.round(220 + 650 * Math.exp(-distance * distance));
      }
      const delta = target - weights[i];
      if (Math.abs(delta) < 0.5) weights[i] = target;
      else {
        weights[i] += delta * amount;
        moving = true;
      }
      letter.style.fontWeight = Math.round(weights[i]);
    });
    if (moving) frame = requestAnimationFrame(paint);
  }
  function update(next) {
    position = next;
    if (frame == null) {
      last = performance.now();
      frame = requestAnimationFrame(paint);
    }
  }
  word.addEventListener("pointermove", (event) => {
    if (reduced.matches) return;
    // Measure the resting letters once. Their changing widths must not move
    // the hover targets or force layout reads between pointer events.
    bounds ??= word.getBoundingClientRect();
    if (!centers) {
      centers = letters.map((letter) => {
        const r = letter.getBoundingClientRect();
        return (r.left + r.width / 2 - bounds.left) / bounds.width;
      });
    }
    update((event.clientX - bounds.left) / bounds.width);
  });
  word.addEventListener("pointerleave", () => update(null));
  word.addEventListener("pointercancel", () => update(null));
  word.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse") update(null);
  });
  reduced.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    frame = null;
    weights.fill(base);
    letters.forEach((letter) => letter.style.removeProperty("font-weight"));
  });
}
