import "./work.css";
const work = [
  {
    title: "Deployment Control Center",
    category: "Developer tools",
    year: 2026,
    role: "Full-stack · Sifars",
    desc: "Checking a release meant opening Azure DevOps, Linode and AWS. I brought pipeline status and live logs into a single dashboard.",
    tech: ["React", "TypeScript", "Node.js", "Docker"],
    number: "10+",
    unit: "projects monitored",
    art: "deploy",
    approach:
      "I designed the database and REST APIs, then connected Azure DevOps webhooks to a WebSocket stream. The React dashboard updates as the pipeline runs. Opening a service reveals its pipeline and container logs side by side.",
    result:
      "Developers and managers can follow the same release across more than ten projects. I separated access into three roles so managers can watch a rollout while developers and admins can start one.",
  },
  {
    title: "Shopping Rewards",
    category: "Commerce",
    year: 2026,
    role: "Admin portal & backend · Sifars",
    desc: "The mobile app shipped with three stores built into its code. I built a portal that lets the team add a retailer without releasing an app update.",
    tech: ["TypeScript", "React", "PostgreSQL", "Firebase"],
    number: "3 → 24",
    unit: "stores supported",
    art: "rewards",
    approach:
      "After comparing retailer APIs, I prototyped a way to load store rules on demand. I built the stores API and an admin form for product URLs, price and image selectors, logos and visibility. I also implemented prize draws in Firebase Cloud Functions.",
    result:
      "The team added 21 retailers through configuration alone. I also fixed a timing issue so shoppers see a confirmation only after the server has registered their entry.",
  },
  {
    title: "CookEasy",
    category: "Recipe platform",
    year: 2025,
    role: "Full-stack · Personal project",
    desc: "Finding a new dinner idea is easy. Finding that same recipe a week later is harder. I built a place to publish, search and save dishes.",
    tech: ["React", "Express", "MongoDB", "Cloudinary"],
    number: "100+",
    unit: "recipes published",
    art: "cook",
    approach:
      "I designed the recipe, comment and favorites models in MongoDB. Express handles search and filtering, Cloudinary stores the photos and protected routes check who can edit each recipe.",
    result:
      "The catalog grew to over a hundred recipes. Cooks can share a dish, talk about it in the comments and keep a personal list of favorites. I deployed CookEasy on Render with a custom domain.",
  },
  {
    title: "Accounting Portal",
    category: "Business software",
    year: 2026,
    role: "Full-stack · Sifars",
    desc: "An accounting team tracked filing deadlines across thousands of spreadsheet rows. I built record views that put the most urgent work first.",
    tech: ["React", "Node.js", "PostgreSQL"],
    number: "5,000+",
    unit: "records organized",
    art: "records",
    approach:
      "I built modules for creating and updating records with permissions based on staff roles. Priority reflects the deadline, and each status shows whether documents have arrived or been filed.",
    result:
      "More than twelve staff use the platform. I also walked through both the employee and client portals during QA to find points where users could get stuck before release.",
  },
  {
    title: "Cloud Deployment",
    category: "Infrastructure",
    year: 2026,
    role: "DevOps · Sifars",
    desc: "A team needed to deploy its AI sales platform and release changes consistently across four services.",
    tech: ["Docker Compose", "Nginx", "Azure Pipelines", "Linode"],
    approach:
      "I deployed the team’s web app, API, AI service and PostgreSQL database on Linode. I set up Nginx as a reverse proxy and configured Azure Pipelines to publish images to Azure Container Registry.",
    result:
      "A merge now triggers the deployment pipeline. I resolved a download timeout in the pipeline and verified that the services came up together in production.",
  },
  {
    title: "Campus Docs",
    category: "Documentation",
    year: 2025,
    role: "Full-stack · Macbease",
    desc: "The documentation for a college community platform was scattered across Markdown files. Readers had to work out which file came next.",
    tech: ["React", "Express", "Node.js", "MongoDB"],
    approach:
      "I built a documentation site with a persistent sidebar and a heading hierarchy for each page. I added previous and next controls so readers could move through a topic in order.",
    result:
      "Readers can now jump directly to a section or follow the documentation from start to finish in one place.",
  },
  {
    title: "Electronics Store",
    category: "E-commerce",
    year: 2024,
    role: "Full-stack · Personal project",
    desc: "A catalog of hundreds of electronics needed two views, one for shoppers browsing by category and one for the people managing the store.",
    tech: ["React", "MongoDB", "Express", "Bootstrap"],
    approach:
      "I built REST endpoints for the product catalog, added category filters to the storefront and connected the admin dashboard to the same data.",
    result:
      "The dashboard supports managing over 500 products and tracking sales. Changes to the catalog flow through to the storefront.",
  },
];
const arrow =
  '<svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg>';
const mockups = {
  deploy: `<img loading="lazy" alt="" src="/clouds.webp"><div class="dash">
 <div class="dash-head"><b>◢ Control Center</b><span>Production ⌄</span></div>
 <div class="dash-inner">
 <div class="dash-title">Deployments <small>● Live</small></div>
 <div class="chart">${[22, 41, 33, 59, 74, 38, 42, 28, 51, 60, 30, 50, 60, 87, 37, 55, 67, 46, 78, 88, 69, 94, 76, 55, 62, 88, 85, 96, 72, 88, 67, 97].map((h, i) => `<i style="height:${h}%;--delay:-${i * 0.24}s"></i>`).join("")}</div>
 ${["web-client", "stores-api", "auth-service"].map((item, i) => `<div class="dash-row"><b>◈　${item}</b><span>⑂ main</span><small>● Ready</small><span>${[2, 6, 14][i]}m ago</span></div>`).join("")}
 </div></div>`,
  rewards: `<img loading="lazy" src="/shoe.webp" alt=""><div class="balance"><b>✳</b><span>Rewards balance<strong>2,450 pts</strong></span></div><div class="earned"><b>✓</b><span>Purchase confirmed<strong>+250 points</strong></span></div>`,
  cook: `<img loading="lazy" src="/pasta.webp" alt=""><div class="recipe"><strong>CookEasy</strong><span>♡ Save</span></div><div class="pasta">Rigatoni alla vodka<span>25 min　·　Serves 2</span></div>`,
  records: `<div class="folder"><div class="sheet"><small>ACCOUNTING　 /　 WORKSPACE</small><strong>Filing overview</strong><div class="donut"></div>${["Filed", "In review", "Pending"].map((name, i) => `<div class="file-row"><i></i>${name}<b>${[68, 20, 12][i]}%</b></div>`).join("")}</div><div class="tab">✳　Records</div></div>`,
};
const cover = (p) =>
  p.art
    ? `<div class="cover ${p.art}" aria-hidden="true">${mockups[p.art]}</div>`
    : "";
const tags = (p) =>
  `<div class="tags">${p.tech.map((t) => `<span>${t}</span>`).join("")}</div>`;
const stack = document.querySelector(".projects");
stack.innerHTML = work
  .filter((p) => p.art)
  .map(
    (p, i) => `<div class="slide">
<div class="project ${i % 2 ? "dark" : ""}">
<div class="description">
 <div class="line">0${i + 1} / 04<span>${p.category}</span></div>
 <div><h3>${p.title}</h3><small>${p.role} · ${p.year}</small><p>${p.desc}</p>${tags(p)}</div>
 <div class="result"><div><strong>${p.number}</strong><small>${p.unit}</small></div>
 <span class="action" aria-hidden="true">View case study ${arrow}</span></div>
</div>
${cover(p)}
<button data-case="${i}" aria-label="View case study for ${p.title}"></button>
</div></div>`,
  )
  .join("");

const dialog = document.querySelector("dialog"),
  article = dialog.querySelector("article");
function show(content) {
  article.innerHTML = content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  article.querySelector("h2").focus({ preventScroll: true });
}
function index() {
  show(
    `<h2 id="project-name" tabindex="-1">All projects</h2>` +
      work
        .map(
          (p, i) =>
            `<button class="index-row" data-case="${i}"><small>0${i + 1}</small>${p.title}<small>${p.year}</small>${arrow}</button>`,
        )
        .join(""),
  );
}
document.querySelector("#all").onclick = index;
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-case]");
  if (!trigger) return;
  const i = +trigger.dataset.case,
    p = work[i],
    next = (i + 1) % work.length;
  show(`<button class="under" id="back">← All projects</button>
 <h2 id="project-name" tabindex="-1">${p.title}</h2><small>${p.role} · ${p.year}</small>
 ${tags(p)}${p.art ? cover(p) + "<small>Concept illustration · Sample data</small>" : ""}
 ${["The problem", "What I built", "The result"].map((label, k) => `<div class="chapter"><h3>${k === 1 && i === 4 ? "What I deployed" : label}</h3><p>${[p.desc, p.approach, p.result][k]}</p></div>`).join("")}
 <button class="index-row" data-case="${next}"><small>Next</small>${work[next].title}${arrow}</button>`);
  document.querySelector("#back").onclick = index;
});
dialog.addEventListener("click", (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    dialog.close();
});

// Animate the artwork inside each fixed frame so the card edges stay aligned.
const entrances = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      entrances.unobserve(target);
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) continue;
      const layers = target.querySelectorAll(".cover > div, .result strong");
      layers.forEach((layer, i) =>
        layer.animate(
          [
            { translate: "0 18px", opacity: 0 },
            { translate: "0 0", opacity: 1 },
          ],
          {
            duration: 620,
            delay: i * 80,
            easing: "cubic-bezier(.2,.8,.25,1)",
            fill: "backwards",
          },
        ),
      );
    }
  },
  { threshold: 0.14 },
);
stack.querySelectorAll(".project").forEach((card) => entrances.observe(card));
