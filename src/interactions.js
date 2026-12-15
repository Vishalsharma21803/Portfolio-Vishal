import {
  siReact,
  siTypescript,
  siNodedotjs,
  siPostgresql,
  siMongodb,
  siDocker,
  siGit,
  siFirebase,
} from "simple-icons";
import "./studio.css";
const stackIcons = [
  siReact,
  siTypescript,
  siNodedotjs,
  siPostgresql,
  siMongodb,
  siFirebase,
  siDocker,
  siGit,
];
const icon = (item) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#${item.hex}" d="${item.path}"/></svg>`;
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

export function initHome() {
  const get = (s) => document.querySelector(s);
  get(".tools").innerHTML = stackIcons
    .map((item) => `<span>${icon(item)}${item.title}</span>`)
    .join("");
  const services = [
    [
      "Frontend",
      "Responsive sites, dashboards and admin tools.",
      "I built the React portal that lets a team add stores to a live shopping app.",
      "#ffc077",
      null,
    ],
    [
      "Backend",
      "REST APIs, real-time updates and serverless functions.",
      "I streamed release updates to a dashboard with Node.js and WebSockets.",
      "#cced95",
      siNodedotjs,
    ],
    [
      "Databases",
      "Data models, search and role-based access.",
      "I designed the MongoDB models for 100+ recipes, comments and favorites.",
      "#ffb7a0",
      siMongodb,
    ],
    [
      "Cloud & CI/CD",
      "Containers, pipelines and production releases.",
      "I deployed four services together on Linode using Docker Compose.",
      "#afdaff",
      siDocker,
    ],
    [
      "Developer tools",
      "Internal workflows, logging and automation.",
      "I built a single place to check deployment logs for more than ten projects.",
      "#d3c5ff",
      siGit,
    ],
  ];
  const preview = get(".preview");
  const buttons = services.map(([title, desc], i) => {
    const b = document.createElement("button");
    b.innerHTML = `<small>0${i + 1}</small><strong>${title}</strong><span>${desc}</span>`;
    b.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") show(i);
    });
    b.onfocus = () => show(i);
    b.onclick = () => {
      show(i);
      if (innerWidth <= 760) preview.scrollIntoView({ block: "nearest" });
    };
    get(".skills").append(b);
    return b;
  });
  let active;
  function show(i) {
    if (active === i) return;
    active = i;
    const [, , text, bg, item] = services[i];
    buttons.forEach((b, n) => b.setAttribute("aria-pressed", i === n));
    preview.style.backgroundColor = bg;
    preview.innerHTML = `<div>${item ? '<div class="tile">' + icon(item) + "</div>" : '<img loading="lazy" src="/computer.webp" alt="">'}<p>${text}</p><span class="line">0${i + 1} / 05</span></div>`;
  }
  show(0);
  get(".orbit").innerHTML = Array.from(
    { length: 20 },
    (_, i) => `<ellipse rx="82" ry="33" transform="rotate(${9 * i})"/>`,
  ).join("");
  const header = get("header");
  const still = matchMedia("(prefers-reduced-motion:reduce)");
  const media = matchMedia(
    "(min-width:960px) and (min-height:700px) and (max-aspect-ratio:2/1) and (prefers-reduced-motion:no-preference)",
  );
  const slides = Array.from(document.querySelectorAll(".slide"));
  const stack = get(".projects");
  const phrases = Array.from(document.querySelectorAll(".flow-text"), (el) => {
    el.innerHTML = el.textContent
      .trim()
      .split(/\s+/)
      .map((word) => `<span>${word}</span>`)
      .join(" ");
    return { el, count: -1 };
  });
  let pending = false,
    pin = false,
    heights = [];
  function resize() {
    heights = slides.map((slide) => slide.offsetHeight);
    pin =
      media.matches && heights.every((height) => height <= innerHeight - 104);
    slides.forEach((slide) => slide.classList.toggle("pinned", pin));
    queue();
  }
  function paint() {
    pending = false;
    const tops = slides.map((slide) => slide.getBoundingClientRect().top);
    for (const line of phrases) {
      const rect = line.el.getBoundingClientRect();
      const words = line.el.children;
      const count = still.matches
        ? words.length
        : Math.max(
            0,
            Math.min(
              words.length,
              Math.ceil(
                ((innerHeight * 0.87 - rect.top) /
                  (rect.height * 0.82 + innerHeight * 0.19)) *
                  words.length,
              ),
            ),
          );
      if (line.count === count) continue;
      line.count = count;
      Array.from(words).forEach((word, i) =>
        word.classList.toggle("pending", i >= count),
      );
    }
    header.classList.toggle("compact", scrollY > 95);
    slides.slice(0, -1).forEach((slide, i) => {
      const value = pin
        ? Math.max(0, Math.min(1, (heights[i] + 84 - tops[i + 1]) / heights[i]))
        : 0;
      if (slide.style.getPropertyValue("--cover") !== String(value))
        slide.style.setProperty("--cover", value);
    });
  }
  function queue() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(paint);
    }
  }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", resize);
  still.addEventListener("change", resize);
  new ResizeObserver(resize).observe(stack);
  resize();
  stack.addEventListener("focusin", (event) => {
    if (!pin || !event.target.matches(":focus-visible")) return;
    const slide = event.target.closest(".slide");
    const top = slides
      .slice(0, slides.indexOf(slide))
      .reduce(
        (s, el) =>
          s + el.offsetHeight + parseFloat(getComputedStyle(stack).rowGap),
        scrollY + stack.getBoundingClientRect().top - 84,
      );
    scrollTo({ top, behavior: "instant" });
  });

  const film = get(".film"),
    video = get(".film video");
  let playing = false,
    inView = false;
  function syncVideo() {
    if (playing && inView && !document.hidden)
      video.play().catch(() => {
        if (video.error) {
          playing = false;
          syncVideo();
        }
      });
    else video.pause();
    film.setAttribute("aria-pressed", playing);
    film.setAttribute(
      "aria-label",
      playing ? "Pause clip of Vishal" : "Play clip of Vishal",
    );
    film.querySelector("i").textContent = playing ? "Ⅱ" : "▶";
    film.querySelector("b").textContent = playing ? "Pause clip" : "Play clip";
  }
  film.onclick = () => {
    playing = !playing;
    syncVideo();
  };
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    syncVideo();
  }).observe(film);
  document.addEventListener("visibilitychange", syncVideo);
}
