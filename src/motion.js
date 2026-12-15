// Split only short headings. Body copy keeps its natural line breaks and selection.
export function revealStories(reduced) {
  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    for (const animation of document.getAnimations()) {
      if (animation.id === "portfolio-entrance") animation.cancel();
    }
  });
  if (reduced.matches) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.classList.remove("lift-pending");
        if (reduced.matches) continue;
        const words = target.querySelectorAll(".lift-word");
        const items = words.length ? words : [target];
        items.forEach((item, i) =>
          item.animate(
            [
              {
                transform: words.length
                  ? "translateY(115%)"
                  : "translateY(32px)",
                opacity: 0,
              },
              { transform: "translateY(0)", opacity: 1 },
            ],
            {
              id: "portfolio-entrance",
              duration: 880,
              delay: words.length ? i * 65 : 85,
              easing: "cubic-bezier(.16,1,.3,1)",
              fill: "backwards",
            },
          ),
        );
      }
    },
    { rootMargin: "0px 0px -4%" },
  );
  document
    .querySelectorAll(
      ".case-start h1,.chapter h2,.showcase h2,.outcome h2,.description h3",
    )
    .forEach((title) => {
      const label = title.textContent.trim();
      title.setAttribute("aria-label", label);
      title.replaceChildren();
      label.split(/\s+/).forEach((word, i) => {
        if (i) title.append(" ");
        const mask = document.createElement("span");
        mask.className = "lift-mask";
        mask.setAttribute("aria-hidden", "true");
        const inner = document.createElement("span");
        inner.className = "lift-word";
        inner.textContent = word;
        mask.append(inner);
        title.append(mask);
      });
      title.classList.add("lift-pending");
      observer.observe(title);
    });
  document
    .querySelectorAll(
      ".case-study p,.description p,.case-study .tags,.outcome strong",
    )
    .forEach((node) => {
      node.classList.add("lift-pending");
      observer.observe(node);
    });
}

export function releaseDemo(panel, reduced) {
  const stages = panel.querySelectorAll(".stage");
  const logs = panel.querySelectorAll(".log-view div");
  const status = panel.querySelector(".release-status");
  const replay = panel.querySelector(".replay");
  let timer;
  function update(index) {
    clearTimeout(timer);
    const current = reduced.matches ? stages.length : index;
    stages.forEach((stage, i) => {
      stage.classList.toggle("done", i < current);
      stage.classList.toggle("running", i === current);
      logs[i].classList.toggle("received", i < current);
    });
    const active = stages[current];
    status.textContent = active
      ? active.textContent + " in progress"
      : "Release healthy";
    panel.classList.toggle("running", !!active);
    if (active) timer = setTimeout(() => update(current + 1), 850);
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        update(0);
      }
    },
    { threshold: 0.16 },
  );
  observer.observe(panel);
  replay.onclick = () => {
    observer.disconnect();
    update(0);
  };
  reduced.addEventListener("change", () => update(stages.length));
}
