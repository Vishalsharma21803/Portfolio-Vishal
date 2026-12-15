import "./koi.js";
import "./interactions.js";
const projects = [
  {
    id: "deployments",
    title: "Deployment Control Center",
    category: "Developer tools",
    year: 2026,
    alt: "Laptop showing a deployment dashboard on a lavender background",
    summary:
      "One dashboard for live deployment status and logs across 10+ projects.",
    story: [
      "At Sifars, checking a release meant opening Azure DevOps, Linode and AWS separately. I built a shared dashboard so developers and managers could see the same pipeline status.",
      "I designed the database and REST APIs, connected Azure DevOps webhooks to a WebSocket stream and built the React interface. Selecting a service brings up its pipeline and container logs.",
      "Three access levels let viewers monitor a release while developers and admins can start deployments.",
    ],
    stack: "React · TypeScript · Node.js · WebSockets · Azure DevOps · Docker",
  },
  {
    id: "rewards",
    title: "Shopping Rewards",
    category: "Commerce",
    year: 2026,
    alt: "Two mobile screens showing shopping rewards and a product",
    summary:
      "A store catalog that grew from 3 to 24 retailers without a mobile app release.",
    story: [
      "The original app had three stores written directly into its code. Each new retailer would have needed another release. I built a proof of concept to show how the app could load store rules on demand.",
      "I built the admin portal and stores API. The team could now configure product links, price and image selectors, branding and visibility in a form. They added 21 stores without touching the code.",
      "I also built the serverless rewards backend and fixed a timing issue so shoppers only see a success message once the server confirms their prize draw entry.",
    ],
    stack: "TypeScript · PostgreSQL · Express · React · Node.js · Firebase",
  },
  {
    id: "cookeasy",
    title: "CookEasy",
    category: "Recipe platform",
    year: 2025,
    alt: "A tomato basil pasta recipe displayed on a tablet",
    summary:
      "A place to publish, discover and save recipes, with over 100 dishes to explore.",
    story: [
      "I built CookEasy around two everyday tasks, finding something to make and saving a recipe for next time. Cooks can publish photos and instructions, filter recipes, leave comments and bookmark favorites.",
      "I designed the MongoDB schema and Express APIs, integrated Cloudinary for food photos and used role-based permissions for protected actions. I deployed the platform to Render with a custom domain.",
    ],
    stack: "React · JavaScript · Node.js · Express · MongoDB · Cloudinary",
  },
];

const select = (query) => document.querySelector(query);
const dialog = select("dialog");
const arrow =
  '<svg aria-hidden="true" class="icon"><use href="#diagonal"/></svg>';
projects.forEach((p, index) => {
  const cover = `<img loading="lazy" src="/${p.id}.webp" width="1536" height="1024" alt="${p.alt}">`;
  const card = document.createElement("button");
  card.type = "button";
  card.className = "project";

  const tech = [
    ["React", "Node.js", "Docker"],
    ["TypeScript", "PostgreSQL", "Firebase"],
    ["React", "MongoDB", "Cloudinary"],
  ];
  card.innerHTML = `<div class="description">
    <div class="folio"><b>0${index + 1} <i>/ 03</i></b> ${p.category} · ${p.year}</div>
    <h3>${p.title}</h3><p>${p.summary}</p>
    <div class="tech">${tech[index].map((n) => "<span>" + n + "</span>").join("")}</div>
    <span class="read">View project <span>${arrow}</span></span>
  </div><figure>${cover}</figure>`;
  const slide = document.createElement("div");
  slide.className = "slide";
  slide.append(card);
  select(".projects").append(slide);
  card.onclick = () => {
    select("article").innerHTML = `${cover}<div>
      <p class="meta">${p.category} · ${p.year} · Concept mockup</p>
      <h3 id="project-name">${p.title}</h3>
      ${p.story.map((text) => `<p>${text}</p>`).join("")}
      <strong>${p.stack}</strong></div>`;
    dialog.showModal();
    dialog.scrollTop = 0;
  };
});
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  )
    dialog.close();
};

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

const badge = select(".badge"),
  clip = select(".badge video");
let flipped = false,
  visible = false,
  model,
  dragged = false;
function syncClip() {
  if (flipped && visible && !document.hidden) clip.play().catch(() => {});
  else clip.pause();
}
function flip() {
  flipped = !flipped;
  badge.setAttribute("aria-pressed", flipped);
  badge.querySelector(".sr").textContent = flipped
    ? "Show front of ID card"
    : "Vishal Sharma, Software Engineer. Flip the ID card to see a short portrait video";
  syncClip();
  model?.flip(flipped);
}
badge.onclick = (event) => {
  if (!dragged || !event.detail) flip();
};
badge.onpointerdown = (event) => {
  if (event.button !== 0) return;
  dragged = false;
  const start = event.clientX;
  badge.setPointerCapture(event.pointerId);
  badge.onpointermove = (e) => {
    const distance = e.clientX - start;
    if (Math.abs(distance) > 6) dragged = true;
    if (dragged) model?.drag(distance / badge.offsetWidth);
  };
  badge.onlostpointercapture = (e) => {
    badge.onpointermove = null;
    if (dragged && Math.abs(e.clientX - start) > badge.offsetWidth * 0.18)
      flip();
    else model?.flip(flipped);
  };
};
document.addEventListener("visibilitychange", syncClip);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncClip();
}).observe(badge);
const loadBadge = new IntersectionObserver(
  async ([entry]) => {
    if (!entry.isIntersecting) return;
    loadBadge.disconnect();
    try {
      const { createBadge } = await import("./badge.js");
      model = await createBadge(badge, clip, reduced);
      model.flip(flipped);
    } catch {
      // The photo and video remain usable on browsers without WebGL.
    }
  },
  { rootMargin: "650px" },
);
loadBadge.observe(badge);
