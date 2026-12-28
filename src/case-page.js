import { parse, parseFragment, serialize } from "parse5";
import { work, pathFor } from "./projects.js";

const notes = {
  prdock: {
    intro:
      "Live previews for pull requests, with optional AI reviews and browser tests.",
    brief:
      "A diff can look right and still break the page, or fail on a migration once the tables hold real data. I wanted to open each change, use it and test it before it was merged, on a server I control.",
    alt: "The PRDock dashboard, where each preview is a shipping container in a dockyard",
    color: "#0e5a74",
    paper: "#d6e7ec",
    brand: "PRDock",
    views: [
      [
        "Open a preview",
        "Pull request 42",
        "Previews",
        "Each pull request gets its own link and its own database. When you push again, the link stays the same and only the new migrations run. Pull requests from forks wait for approval.",
        ["Web app|Live", "API|Live", "PostgreSQL|Seeded copy"],
      ],
      [
        "Review and test",
        "Review finished",
        "Quality",
        "Gitleaks removes secrets before Claude reads the change and comments on the exact lines. Playwright then tries the feature in a browser, checks each failure twice and records a video. A test that passes can be saved and replayed without AI.",
        ["Secrets|None found", "Review|2 comments", "Browser test|Passed"],
      ],
    ],
    foot: "See the change before you merge it",
  },
  deploy: {
    intro: "A shared view of releases across Azure DevOps, Linode and AWS.",
    brief:
      "Is the build still running, or did the service fail to start? Answering that meant checking three platforms and matching up their logs by hand.",
    alt: "A completed release on a widescreen monitor beside three small servers",
    color: "#ad340e",
    paper: "#f4dddb",
    views: [
      [
        "Release status",
        "An Azure DevOps webhook tells the server when a stage changes. I used a WebSocket to push that change to everyone watching the release.",
      ],
      [
        "Service logs",
        "A successful build doesn’t guarantee a healthy service. I put container logs beside the pipeline so the team can see what happened after the handoff.",
      ],
    ],
    foot: "One place to follow a rollout",
  },
  rewards: {
    intro:
      "A store catalog the team could grow without waiting for a mobile release.",
    brief:
      "Every new retailer required an app update. Each had its own product links, prices and imagery. How could the team manage those differences on their own?",
    alt: "A rewards balance on a mobile phone beside a silver running shoe",
    color: "#b42216",
    paper: "#f4dddb",
    brand: "Rewards",
    views: [
      [
        "Add a store",
        "Store settings",
        "Store portal",
        "The team can configure where a product page starts and which parts contain the title, price and image. The app reads these rules from the stores API.",
        [
          "Product page|/products/",
          "Price selector|.price",
          "Visibility|Published",
        ],
      ],
      [
        "Confirm an entry",
        "Prize draw",
        "My rewards",
        "The app once showed success while a draw entry was still in flight. Now the interface waits for Firebase to confirm the entry before it celebrates.",
        ["Points earned|+250", "Draw entry|Confirmed", "New balance|2,450 pts"],
      ],
    ],
    foot: "Twenty-one more stores",
  },
  cook: {
    intro: "A recipe collection that remembers what you want to cook again.",
    brief:
      "I kept losing good recipes in a trail of open tabs. I wanted a place where the next dinner idea and last week’s favorite were equally easy to find.",
    alt: "A CookEasy pasta recipe on a tablet in a sunlit kitchen",
    color: "#8f2714",
    paper: "#f4e5bc",
    brand: "CookEasy",
    views: [
      [
        "Discover",
        "Rigatoni alla vodka",
        "Recipe book",
        "Search and filters narrow down the catalog. Each recipe brings the photo, ingredients and steps together, with comments for the next cook.",
        ["Prep time|10 min", "Cook time|20 min", "Servings|4"],
      ],
      [
        "Save a favorite",
        "My cookbook",
        "Saved recipes",
        "A saved recipe links the cook to the original dish. They can return to it from their own collection while the author keeps control of edits.",
        ["Rigatoni|30 min", "Lemon spaghetti|20 min", "Pesto gnocchi|30 min"],
      ],
    ],
    foot: "A cookbook people can add to",
  },
  records: {
    intro:
      "A deadline-first workspace for an accounting team with thousands of records.",
    brief:
      "A spreadsheet could hold the records, but it took effort to see which deadline was closest, what was missing and who could make a change.",
    alt: "A laptop showing a filing overview on a desk with green folders",
    color: "#155248",
    paper: "#d7e7d6",
    brand: "Records",
    views: [
      [
        "Set priorities",
        "Upcoming deadlines",
        "Work queue",
        "Deadline-based priority surfaces the most time-sensitive records. A staff member can check what needs attention before opening the full record.",
        ["Record 028|Today", "Record 031|Tomorrow", "Record 047|Friday"],
      ],
      [
        "Track progress",
        "Filing history",
        "Record 028",
        "The team can distinguish documents received from work filed. Role-based permissions determine who can update the record.",
        ["Requested|Monday", "Received|Tuesday", "Filed|Today"],
      ],
    ],
    foot: "A clearer queue for 12+ staff",
  },
  cloud: {
    intro: "A production rollout for four connected services on Linode.",
    brief:
      "The sales platform was ready to go live. My part was getting the team’s web app, API, AI service and database running together on one host.",
    alt: "An aisle of server racks illuminated by violet light",
    color: "#5538a6",
    paper: "#dfdaf5",
    brand: "Infrastructure",
    number: "4",
    unit: "containers in production",
    views: [
      [
        "Services",
        "Service health",
        "Production",
        "Nginx routes traffic to the application. Docker Compose defines how the web app, API and AI service run alongside PostgreSQL.",
        ["Web client|Online", "API + AI|Online", "PostgreSQL|Online"],
      ],
      [
        "Pipeline",
        "Release pipeline",
        "Build steps",
        "Azure Pipelines builds the images and publishes them to the registry. I fixed a timeout in the download step and checked the live rollout.",
        ["Merge|Complete", "Publish images|Complete", "Deploy|Complete"],
      ],
    ],
    foot: "A repeatable release process",
  },
  campus: {
    intro:
      "A single place to find and read documentation for a college community platform.",
    brief:
      "The answers were already there, scattered across Markdown files. Finding the right file and knowing where to go next were the hard parts.",
    alt: "A Macbease documentation site on a laptop looking out over a campus",
    color: "#2655a3",
    paper: "#d7e6f5",
    brand: "Campus Docs",
    number: "3",
    unit: "ways to navigate the docs",
    views: [
      [
        "Browse topics",
        "Getting started",
        "Contents",
        "The sidebar organizes related pages. Readers can see the structure of the documentation without opening each file in turn.",
        ["Introduction|01", "College events|02", "Participation|03"],
      ],
      [
        "Read in order",
        "College events",
        "Guide",
        "Headings make a long page easier to scan. Previous and next links let readers follow a guide without going back to the sidebar.",
        ["Previous|Introduction", "Reading|Events", "Next|Participation"],
      ],
    ],
    foot: "Three ways to find an answer",
  },
  store: {
    intro:
      "An electronics storefront and a shared catalog for the people running it.",
    brief:
      "Shoppers needed to narrow a large catalog down to a few relevant products. The people managing the shop needed to keep that same catalog up to date.",
    alt: "Studio photograph of silver over-ear headphones",
    color: "#293674",
    paper: "#e3e2f9",
    brand: "Electronics",
    number: "500+",
    unit: "products managed",
    views: [
      [
        "Shop",
        "Studio headphones",
        "Audio",
        "Category filters narrow the selection before a shopper opens a product. The React storefront reads its catalog from the store API.",
        ["Category|Audio", "Finish|Silver", "Availability|In stock"],
      ],
      [
        "Manage",
        "Inventory",
        "Store admin",
        "The admin view combines product management and sales tracking. Both interfaces use the same catalog, so edits reach the storefront.",
        ["Headphones|18 units", "Speakers|24 units", "Earbuds|12 units"],
      ],
    ],
    foot: "One catalog, two perspectives",
  },
};
const pad = (n) => String(n).padStart(2, "0");
const hero = (p) =>
  p.scene === "deploy"
    ? "/deployment-studio.webp"
    : "/feature-" + p.scene + ".webp";

// Close-up views show the next action in each workflow.
function detail(scene) {
  const snippets = {
    prdock:
      '<div class="log-view"><b>●　●　●</b><span>✓　Open the shop</span><span>✓　Add to cart</span><span>✓　Cart shows 1 item</span></div>',
    rewards: '<div class="award"><b>✓</b>Entry confirmed</div>',
    cook: '<div class="saved-dish"><img src="/pasta.webp" alt="" loading="lazy"><b>♥　Saved</b></div>',
    records: '<div class="track"><b>✓</b><i></i><b>✓</b><i></i><b>✓</b></div>',
    cloud:
      '<div class="log-view"><b>●　●　●</b><span>✓　Image published</span><span>✓　Services started</span><span>›　All checks passed</span></div>',
    campus: '<div class="guide"><b>←</b><span>02 / 03</span><b>→</b></div>',
    store: '<div class="stock"><b>18</b><b>24</b><b>12</b></div>',
  };
  return '<div class="detail">' + snippets[scene] + "</div>";
}

function screen(d, v, i, phone) {
  const [, heading, group, , items] = v;
  const photos = {
    prdock: "prdock-yard",
    rewards: "shoe",
    cook: "pasta",
    store: "feature-store",
  };
  const visual = photos[d.scene];
  const bars = [
    36, 62, 48, 74, 30, 48, 60, 51, 75, 90, 65, 40, 63, 88, 94, 78, 88, 68, 91,
    100,
  ];
  const graph = visual
    ? `<div class="sample-media"><img loading="lazy" class="sample-image" src="/${visual}.webp" alt=""></div>`
    : d.scene === "campus"
      ? `<div class="sample-book"><svg viewBox="0 0 120 48" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 42h96M21 42V20l39-16 39 16v22M21 20h78M57 13h6M32 26v12m11-12v12m11-12v12m11-12v12m11-12v12m11-12v12"/></svg></div>`
      : d.scene === "records"
        ? `<div class="sample-ring"></div>`
        : `<div class="sample-graph">${bars.map((h) => `<i style="height:${h}%"></i>`).join("")}</div>`;
  return `<div class="${phone ? "phone" : "browser"}">
 <div class="bezel">${phone ? "<i></i>" : "<i></i><i></i><i></i>"}</div>
 <div class="product">
 <div class="side"><strong>✳ ${d.brand}</strong><span>${group}</span><span>${d.views[1 - i][2]}</span></div>
 <div class="screen-content"><small>${group}</small><strong>${heading}</strong>${i ? detail(d.scene) : graph}
 ${items
   .map((row) => {
     const [name, value] = row.split("|");
     return `<div class="sample-row"><span>${name}</span><b>${value}</b></div>`;
   })
   .join("")}
 </div></div></div>`;
}

function releaseDemo() {
  const stages = [
    [
      "Webhook",
      "00:02",
      "Azure DevOps webhook received (main)",
      "M6 3v12 M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 9a9 9 0 0 1-9 9",
    ],
    [
      "Build",
      "00:24",
      "Built Docker images via Compose",
      "M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10",
    ],
    [
      "Push",
      "00:46",
      "Published image to Azure Container Registry",
      "M12 16V3 M7 8l5-5 5 5 M4 15v5h16v-5",
    ],
    [
      "Deploy",
      "01:02",
      "Container healthy · HTTP 200",
      "M2 12h5l3-8 4 16 3-8h5",
    ],
  ];
  return `<div class="release-demo">
    <div class="release-bar"><div><small>PRODUCTION　/　MAIN</small><strong>platform-api <span>main</span></strong></div>
    <button type="button" class="replay">↻ Replay</button></div>
    <div class="pipeline">${stages.map(([label, , , path]) => `<div class="stage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label}</div>`).join("")}</div>
    <div class="terminal"><div class="release-status" aria-live="polite">Release healthy</div>
    <div class="log-view">${stages.map(([, time, log]) => `<div><time>${time}</time><span>${log}</span></div>`).join("")}</div></div>
  </div>`;
}

function story(p) {
  const index = work.indexOf(p),
    next = work[(index + 1) % work.length];
  const d = { ...p, ...notes[p.scene] };
  const facts = [
    ["Project", d.category],
    ["My role", d.role],
    ["Team", d.team],
    ["Year", d.year],
  ];
  return `<main id="study" class="case-study study-${p.scene}" style="--theme:${d.color};--tint:${d.paper}">
 <section class="case-start">
 <div class="line"><a class="under" href="/#all">← All projects</a><span>${pad(index + 1)} / ${pad(work.length)}</span></div>
 <h1>${p.title}</h1>
 <div class="summary"><p>${d.intro}</p><small>${d.category}<br>${d.year}</small></div>
 <img fetchpriority="high" class="banner" src="${hero(p)}" alt="${d.alt}">
 <dl class="facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
 </section>
 <section class="chapter"><h2>The brief</h2><p>${d.brief}</p></section>
 <section class="chapter"><h2>My approach</h2><div><p>${d.approach}</p><div class="tags">${(d.stack ?? d.tech).map((t) => `<span>${t}</span>`).join("")}</div>${d.links?.length ? `<div class="project-links">${d.links.map((l) => `<a class="under" href="${l.href}" target="_blank" rel="noopener">${l.label} ↗</a>`).join("")}</div>` : ""}</div></section>
 <section class="showcase">
 <div class="lead"><h2>Inside the project</h2><p>${p.scene === "deploy" ? "Follow a simulated release from build to health check. Replay it or inspect the service logs." : "Explore two parts of the workflow. These are concept views with sample data."}</p></div>
 <div class="scenes" role="group" aria-label="Choose a workflow">
 ${d.views.map(([label], i) => `<button aria-pressed="${!i}" aria-controls="example-${i}">${label}</button>`).join("")}
 </div>
 ${p.scene === "deploy" ? releaseDemo() : ""}
 <div aria-live="polite">${d.views
   .map(
     (v, i) => `<div class="example" id="example-${i}" ${i ? "hidden" : ""}>
 ${p.scene === "deploy" ? "" : `<div class="devices" aria-hidden="true">${screen(d, v, i, false)}${screen(d, v, i, true)}</div>`}
 <div class="caption"><small>${pad(i + 1)} / 02</small><p>${p.scene === "deploy" ? v[1] : v[3]}</p></div></div>`,
   )
   .join("")}</div>
 </section>
 <section class="outcome"><div><strong>${d.number}</strong><small>${d.unit}</small></div><div><h2>${d.foot}</h2><p>${d.result}</p></div></section>
 <a class="following" href="${pathFor(next)}"><div class="line">Next project <span>${pad(work.indexOf(next) + 1)} / ${pad(work.length)}</span></div>
 <div class="next-grid"><div><h2>${next.title}&nbsp;<svg class="icon"><use href="#diagonal"/></svg></h2><small>${next.category} · ${next.year}</small></div>
 <img class="banner" src="${hero(next)}" loading="lazy" alt=""></div></a>
 </main>`;
}
// Parse the built shell so formatting, attribute order and asset hashes may change.
export function casePage(template, project) {
  const doc = parse(template);
  const html = doc.childNodes.find((node) => node.tagName === "html");
  const [head, body] = html.childNodes.filter((node) => node.tagName);
  const attr = (node, key) => node.attrs.find((a) => a.name === key);
  const has = (node, name) =>
    attr(node, "class")?.value.split(/\s+/).includes(name);
  const children = (node) => node.childNodes.filter((n) => n.tagName);
  const required = (parent, tag, test = () => true) => {
    const matches = children(parent).filter(
      (n) => n.tagName === tag && test(n),
    );
    if (matches.length !== 1)
      throw new Error(`Expected one ${tag} in ${project.slug} shell`);
    return matches[0];
  };
  required(head, "title").childNodes[0].value =
    `${project.title} — Vishal Sharma`;
  attr(
    required(head, "meta", (n) => attr(n, "name")?.value === "description"),
    "content",
  ).value = notes[project.scene].intro;
  attr(
    required(head, "meta", (n) => attr(n, "property")?.value === "og:title"),
    "content",
  ).value = `${project.title} — Vishal Sharma`;
  attr(
    required(
      head,
      "meta",
      (n) => attr(n, "property")?.value === "og:description",
    ),
    "content",
  ).value = notes[project.scene].intro;
  attr(
    required(
      head,
      "link",
      (n) =>
        attr(n, "rel")?.value === "preload" && attr(n, "as")?.value === "image",
    ),
    "href",
  ).value = hero(project);

  const main = required(body, "main");
  const opening = required(body, "div", (n) => has(n, "opening"));
  const header = required(body, "header");
  const classes = attr(header, "class");
  if (classes) classes.value += " compact";
  else header.attrs.push({ name: "class", value: "compact" });

  function updateLinks(node) {
    for (const child of children(node)) {
      if (child.tagName === "a" && attr(child, "href")) {
        const href = attr(child, "href");
        if (has(child, "skip")) {
          href.value = "#study";
          child.childNodes[0].value = "Skip to case study";
        } else if (has(node, "end") && href.value === "#home")
          href.value = "#study";
        else if (
          href.value.startsWith("#") &&
          !["#navigation", "#page"].includes(href.value)
        ) {
          if (node.tagName === "nav" && href.value === "#work") {
            child.attrs.push({ name: "aria-current", value: "page" });
          }
          href.value = "/" + href.value;
        }
      }
      if (child !== main) updateLinks(child);
    }
  }
  updateLinks(body);
  body.childNodes = body.childNodes.filter(
    (n) => n.tagName !== "dialog" && n !== opening,
  );
  body.childNodes[body.childNodes.indexOf(main)] = parseFragment(
    story(project),
  ).childNodes[0];
  return serialize(doc);
}
