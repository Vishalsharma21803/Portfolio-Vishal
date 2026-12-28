import { work, pathFor } from "./projects.js";
import {
  siReact,
  siTypescript,
  siNodedotjs,
  siExpress,
  siPostgresql,
  siMongodb,
  siDocker,
  siGit,
  siGithub,
  siPostman,
  siFirebase,
  siRedis,
  siClaude,
} from "simple-icons";
import { playwrightLogo } from "./playwright-logo.js";
const stackIcons = [
  siReact,
  siTypescript,
  siNodedotjs,
  siPostgresql,
  siMongodb,
  siRedis,
  siFirebase,
  siDocker,
  siClaude,
  siGit,
];
const siAws = {
  title: "AWS",
  markup: `<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="13.2" text-anchor="middle" font-family="Inter Variable,system-ui,sans-serif" font-weight="800" font-size="8.2" letter-spacing="-0.4" fill="#232F3E">aws</text><path fill="none" stroke="#FF9900" stroke-width="1.8" stroke-linecap="round" d="M3.5 16.5c4.8 3.2 12.2 3.2 16.8-.2"/><path fill="none" stroke="#FF9900" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M18.3 15.6l2.3.5-.6 2.3"/></svg>`,
};
const siAzure = {
  title: "Azure",
  markup: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#0078D4" d="M13.05 2.5L6.2 18.8h4.9l4.4-10.8 2.8 7.3h-4.7l-1.9 3.5H21.5L15.1 2.5h-2.05z"/><path fill="#50E6FF" d="M10.4 3.6L2.5 18.8h4.1L12.7 4.4 10.4 3.6z"/></svg>`,
};
const siPlaywright = { title: "Playwright", markup: playwrightLogo };
const icon = (item, color) =>
  item.markup ||
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#${color || item.hex}" d="${item.path}"/></svg>`;
const pad = (n) => String(n).padStart(2, "0");
const services = [
  {
    scene: "rewards",
    title: "Frontend",
    desc: "Responsive sites, dashboards and admin tools.",
    text: "I built the React and TypeScript portal that lets a team add stores to a live shopping app.",
    bg: "#ffc077",
    items: [
      { item: siReact, label: "React", color: "087EA4" },
      { item: siTypescript, label: "TypeScript" },
    ],
  },
  {
    scene: "deploy",
    title: "Backend",
    desc: "REST APIs, real-time updates and serverless functions.",
    text: "I streamed release updates to a dashboard with Node.js, Express and WebSockets.",
    bg: "#cced95",
    items: [
      { item: siNodedotjs, label: "Node.js" },
      { item: siExpress, label: "Express" },
      { item: siFirebase, label: "Firebase" },
    ],
  },
  {
    scene: "cook",
    title: "Databases",
    desc: "Data models, search and role-based access.",
    text: "I designed PostgreSQL and MongoDB schemas and built PRDock to give every preview its own seeded database.",
    bg: "#ffb7a0",
    items: [
      { item: siPostgresql, label: "PostgreSQL" },
      { item: siMongodb, label: "MongoDB" },
      { item: siRedis, label: "Redis" },
    ],
  },
  {
    scene: "cloud",
    title: "Cloud & CI/CD",
    desc: "Containers, pipelines and production releases.",
    text: "I deployed four services with Docker Compose, automated CI/CD with Azure Pipelines and monitored releases across Azure, Linode and AWS.",
    bg: "#afdaff",
    items: [
      { item: siDocker, label: "Docker", color: "2496ED" },
      { item: siAws, label: "AWS" },
      { item: siAzure, label: "Azure" },
    ],
  },
  {
    scene: "prdock",
    title: "AI & testing",
    desc: "Code reviews, browser tests and AI workflows.",
    text: "I used the Claude API to review pull requests and Playwright to try each change in a real browser.",
    bg: "#f7c6d9",
    items: [
      { item: siClaude, label: "Claude API" },
      { item: siPlaywright, label: "Playwright" },
    ],
  },
  {
    scene: "deploy",
    title: "Developer tools",
    desc: "Internal workflows, logging and automation.",
    text: "I built one dashboard that shows live pipeline status and container logs for more than ten projects.",
    bg: "#d3c5ff",
    items: [
      { item: siGit, label: "Git" },
      { item: siGithub, label: "GitHub" },
      { item: siPostman, label: "Postman" },
    ],
  },
];

const arrow =
  '<svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg>';
const mockups = {
  prdock: `<img loading="lazy" alt="" src="/prdock-yard.webp"><div class="pr-card"><strong>PR 42<span>Live</span></strong><ul><li>Preview ready</li><li>Review posted</li><li>Browser test passed</li></ul></div>`,
  deploy: `<img loading="lazy" alt="" src="/deployment-engine.webp"><div class="pipeline-strip"><span>Build</span><i></i><span>Push</span><i></i><span>Deploy</span></div>`,
  rewards: `<img loading="lazy" src="/shoe.webp" alt=""><div class="balance"><b>✳</b><span>Rewards balance<strong>2,450 pts</strong></span></div><div class="earned"><b>✓</b><span>Purchase confirmed<strong>+250 points</strong></span></div>`,
  cook: `<img loading="lazy" src="/pasta.webp" alt=""><div class="recipe"><strong>CookEasy</strong><span>♡ Save</span></div><div class="pasta">Rigatoni alla vodka<span>30 min　·　Serves 4</span></div>`,
  records: `<div class="folder"><div class="sheet"><small>ACCOUNTING　 /　 WORKSPACE</small><strong>Filing overview</strong><div class="donut"></div>${["Filed", "In review", "Pending"].map((name, i) => `<div class="file-row"><i></i>${name}<b>${[68, 20, 12][i]}%</b></div>`).join("")}</div><div class="tab">✳　Records</div></div>`,
};
const cover = (p) =>
  p.art
    ? `<div class="cover ${p.art}" aria-hidden="true">${mockups[p.art]}</div>`
    : "";
const tags = (p) =>
  `<div class="tags">${p.tech.map((t) => `<span>${t}</span>`).join("")}</div>`;

// Build real links first. Interactions enhance these nodes once the module loads.
export function homePage(template) {
  const featured = work.filter((p) => p.art);
  const projects = featured
    .map(
      (p, i) => `<div class="slide">
<div class="project ${i % 2 ? "dark" : ""}">
<div class="description">
 <div class="line">${pad(i + 1)} / ${pad(featured.length)}<span>${p.category}</span></div>
 <div><h3>${p.title}</h3><small>${p.role} · ${p.team} · ${p.year}</small><p>${p.desc}</p>${tags(p)}</div>
 <div class="result"><div><strong>${p.number}</strong><small>${p.unit}</small></div>
 <span class="action" aria-hidden="true">View case study ${arrow}</span></div>
</div>
${cover(p)}
<a class="case-link" href="${pathFor(p)}" aria-label="View case study for ${p.title}"></a>
</div></div>`,
    )
    .join("");

  const projectList =
    `<h2 id="project-name" tabindex="-1">All projects</h2>` +
    work
      .map(
        (p, i) =>
          `<a class="index-row" href="${pathFor(p)}"><small>${pad(i + 1)}</small>${p.title}<small>${p.year}</small>${arrow}</a>`,
      )
      .join("");
  const tools = stackIcons
    .map((item) => `<span>${icon(item)}${item.title}</span>`)
    .join("");
  const skills = services
    .map(({ scene, title, desc }, i) => {
      const project = work.find((p) => p.scene === scene);
      return `<a href="${pathFor(project)}"><small>${pad(i + 1)}</small><strong>${title}</strong><span>${desc}</span></a>`;
    })
    .join("");
  const previews = services
    .map(
      ({ text, bg, items }, i) =>
        `<div data-bg="${bg}" ${i ? "hidden" : ""}><div class="tile-group" data-count="${items.length}">${items
          .map(
            ({ item, label, color }) =>
              `<div class="tile">${icon(item, color)}<span>${label}</span></div>`,
          )
          .join(
            "",
          )}</div><p>${text}</p><span class="line">${pad(i + 1)} / ${pad(services.length)}</span></div>`,
    )
    .join("");
  const slots = {
    tools,
    skills,
    previews,
    projects,
    projectList,
    featuredCount: pad(featured.length),
    featuredLabel:
      [
        "Zero",
        "One",
        "Two",
        "Three",
        "Four",
        "Five",
        "Six",
        "Seven",
        "Eight",
        "Nine",
      ][featured.length] ?? String(featured.length),
    total: work.length,
  };
  return template.replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(slots, key))
      throw new Error("Unknown homepage slot " + key);
    return slots[key];
  });
}
