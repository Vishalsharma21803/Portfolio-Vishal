import { work, pathFor } from "./projects.js";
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
const pad = (n) => String(n).padStart(2, "0");
const services = [
  {
    scene: "rewards",
    title: "Frontend",
    desc: "Responsive sites, dashboards and admin tools.",
    text: "I built the React portal that lets a team add stores to a live shopping app.",
    bg: "#ffc077",
    item: null,
  },
  {
    scene: "deploy",
    title: "Backend",
    desc: "REST APIs, real-time updates and serverless functions.",
    text: "I streamed release updates to a dashboard with Node.js and WebSockets.",
    bg: "#cced95",
    item: siNodedotjs,
  },
  {
    scene: "cook",
    title: "Databases",
    desc: "Data models, search and role-based access.",
    text: "I designed the MongoDB models for 100+ recipes, comments and favorites.",
    bg: "#ffb7a0",
    item: siMongodb,
  },
  {
    scene: "cloud",
    title: "Cloud & CI/CD",
    desc: "Containers, pipelines and production releases.",
    text: "I deployed four services together on Linode using Docker Compose.",
    bg: "#afdaff",
    item: siDocker,
  },
  {
    scene: "deploy",
    title: "Developer tools",
    desc: "Internal workflows, logging and automation.",
    text: "I built a single place to check deployment logs for more than ten projects.",
    bg: "#d3c5ff",
    item: siGit,
  },
];

const arrow =
  '<svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg>';
const mockups = {
  deploy: `<img loading="lazy" alt="" src="/deployment-engine.webp"><div class="pipeline-strip"><span>Build</span><i></i><span>Test</span><i></i><span>Deploy</span></div>`,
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
      ({ text, bg, item }, i) =>
        `<div data-bg="${bg}" ${i ? "hidden" : ""}>${item ? '<div class="tile">' + icon(item) + "</div>" : '<img loading="lazy" src="/computer.webp" alt="">'}<p>${text}</p><span class="line">${pad(i + 1)} / ${pad(services.length)}</span></div>`,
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
