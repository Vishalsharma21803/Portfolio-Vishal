import "./boba.js";
import "./koi.js";
import { initWork } from "./work.js";
import { initHome } from "./interactions.js";
import "./case.css";
import { revealStories, releaseDemo } from "./motion.js";
const select = (query) => document.querySelector(query);
if (document.querySelector(".hero")) {
  initWork();
  initHome();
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
function setMenu(open) {
  select("nav").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menu.onclick = () => setMenu(!select("nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && select("nav").classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
select("header").addEventListener("focusout", (e) => {
  if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});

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
const revealName = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) {
      word.classList.add("arrived");
      revealName.disconnect();
    }
  },
  { threshold: 0.16 },
);
revealName.observe(word);
function resetWeight() {
  for (const letter of letters) letter.style.removeProperty("font-weight");
}
word.addEventListener("pointermove", (event) => {
  if (reduced.matches) return;
  const bounds = word.getBoundingClientRect();
  const pos = (event.clientX - bounds.left) / bounds.width;
  const centers = letters.map((el) => {
    const box = el.getBoundingClientRect();
    return (box.left + box.width / 2 - bounds.left) / bounds.width;
  });
  letters.forEach((el, i) => {
    const distance = (centers[i] - pos) * 4.6;
    el.style.fontWeight = Math.round(
      220 + 650 * Math.exp(-distance * distance),
    );
  });
});
word.addEventListener("pointerleave", resetWeight);
word.addEventListener("pointerup", (e) => {
  if (e.pointerType !== "mouse") resetWeight();
});
reduced.addEventListener("change", resetWeight);
