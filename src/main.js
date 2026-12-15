import "./koi.js";
import "./work.js";
import "./interactions.js";
const select = (query) => document.querySelector(query);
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
