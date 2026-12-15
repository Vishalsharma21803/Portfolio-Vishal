import "./work.css";
import { work, pathFor } from "./projects.js";
export function initWork() {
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
<a class="case-link" href="${pathFor(p)}" aria-label="View case study for ${p.title}"></a>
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
              `<a class="index-row" href="${pathFor(p)}"><small>0${i + 1}</small>${p.title}<small>${p.year}</small>${arrow}</a>`,
          )
          .join(""),
    );
  }
  document.querySelector("#all").onclick = index;
  if (location.hash === "#all") index();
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
}
