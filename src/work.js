import "./work.css";
export function initWork() {
  const stack = document.querySelector(".projects");
  const dialog = document.querySelector("#projects-dialog");
  const trigger = document.querySelector("#all");
  const article = document.querySelector("#project-list");
  if (typeof dialog.showModal === "function") {
    dialog.append(article);
    trigger.setAttribute("aria-haspopup", "dialog");
    function openIndex() {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      article.querySelector("h2").focus({ preventScroll: true });
    }
    trigger.onclick = (event) => {
      event.preventDefault();
      openIndex();
    };
    const isIndex = () => ["#all", "#project-list"].includes(location.hash);
    if (isIndex()) openIndex();
    window.addEventListener("hashchange", () => {
      if (isIndex()) openIndex();
      else if (dialog.open) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (isIndex()) {
        history.replaceState(
          history.state,
          "",
          location.pathname + location.search,
        );
        trigger.focus();
      }
    });
  }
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
        target.classList.add("entered");
        const layers = target.querySelectorAll(".cover > div, .result strong");
        layers.forEach((layer, i) =>
          layer.animate(
            [
              { translate: "0 18px", opacity: 0 },
              { translate: "0 0", opacity: 1 },
            ],
            {
              id: "portfolio-entrance",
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
