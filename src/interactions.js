import {
  siReact,
  siTypescript,
  siJavascript,
  siTailwindcss,
  siVite,
  siNodedotjs,
  siExpress,
  siPostgresql,
  siMongodb,
  siFirebase,
  siDocker,
  siNginx,
  siLinux,
  siGit,
} from "simple-icons";
import "./studio.css";

const groups = [
  [siReact, siTypescript, siJavascript, siTailwindcss, siVite],
  [siNodedotjs, siExpress, siPostgresql, siMongodb, siFirebase],
  [
    siDocker,
    {
      title: "Azure Pipelines",
      hex: "0078d4",
      path: "M8 2h8l8 20h-8l-6-5h6L12 7 7 22H0Z",
    },
    siLinux,
    siNginx,
    siGit,
  ],
];
const icon = (item) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#${item.hex}" d="${item.path}"/></svg>`;
const switches = document.querySelectorAll(".tool-switch button");
const list = document.querySelector(".tool-list");
const floaters = document.querySelectorAll(".float-icon");
function showTools(index) {
  switches.forEach((button, i) =>
    button.setAttribute("aria-pressed", i === index),
  );
  const group = groups[index];
  list.innerHTML = group
    .map(
      (item, i) => `<span style="--i:${i}">${icon(item)}${item.title}</span>`,
    )
    .join("");
  floaters.forEach((box, i) => (box.innerHTML = icon(group[i])));
}
switches.forEach((button, i) => (button.onclick = () => showTools(i)));
showTools(0);

const dock = document.querySelector(".dock");
const anchors = Array.from(dock.children).map((link) =>
  document.querySelector(link.hash),
);
const still = matchMedia("(prefers-reduced-motion:reduce)");
const wide = matchMedia(
  "(min-height:660px) and (min-width:761px) and (max-aspect-ratio:21/10)",
);
let pending = false,
  current = -1;
function paint() {
  pending = false;
  const active = anchors.findLastIndex(
    (el) => el.getBoundingClientRect().top < innerHeight * 0.46,
  );
  dock.classList.toggle(
    "show",
    active > 0 &&
      scrollY + innerHeight < document.documentElement.scrollHeight - 40,
  );
  if (current !== active)
    Array.from(dock.children).forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  current = active;
  const cards = document.querySelectorAll(".slide");
  cards.forEach((slide, i) => {
    const next = cards[i + 1];
    if (!next) return;
    const top = next.getBoundingClientRect().top;
    const amount =
      wide.matches && !still.matches
        ? Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight - 96)))
        : 0;
    slide.style.setProperty("--cover", amount);
  });
}
function queue() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(paint);
  }
}
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
still.addEventListener("change", queue);
new ResizeObserver(queue).observe(document.body);
queue();

const local = document.querySelector(".local time");
const india = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
});
function updateTime() {
  const now = new Date();
  local.dateTime = now.toISOString();
  local.textContent = india.format(now);
}
updateTime();
setInterval(updateTime, 10000);

// When keyboard users tab backwards through a pinned stack, reveal the focused card.
document.querySelector(".projects").addEventListener("focusin", (event) => {
  if (!wide.matches || still.matches || !event.target.matches(":focus-visible"))
    return;
  const slide = event.target.closest(".slide");
  if (!slide) return;
  const { top, bottom } = slide.getBoundingClientRect();
  if (
    bottom <= innerHeight &&
    (!slide.nextElementSibling ||
      slide.nextElementSibling.getBoundingClientRect().top >= bottom)
  )
    return;
  const stack = slide.parentElement;
  const offset = Array.from(stack.children)
    .slice(0, Array.from(stack.children).indexOf(slide))
    .reduce(
      (s, el) =>
        s + el.offsetHeight + parseFloat(getComputedStyle(el).marginTop),
      0,
    );
  window.scrollTo({
    top: scrollY + stack.getBoundingClientRect().top + offset - 92,
    behavior: "instant",
  });
});
