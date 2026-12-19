import "./contact-form.css";

const WEB3FORMS_URL = "https://api.web3forms.com/submit";
const ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY || "").trim();

const TOPIC_HINTS = {
  "Full-time role": {
    placeholder: "Hi Vishal, I’m hiring for…",
    help: "Tip: mention the role, team, location and how to take the next step.",
  },
  "Freelance / Project": {
    placeholder: "Hi Vishal, I’m building…",
    help: "Tip: describe the product, your timeline and what you need help with.",
  },
  "Just saying hi": {
    placeholder: "Hi Vishal, I came across your portfolio and…",
    help: "Tip: a line or two is perfect. Say what caught your eye.",
  },
};

const REQUIRED_MESSAGES = {
  "cf-name": "Please enter your name.",
  "cf-email": "Please enter your email address so I can reply.",
  "cf-message": "Please write a short message.",
};

export function initContactForm() {
  const trigger = document.querySelector(".invitation a.action");
  const dialog = document.querySelector("#contact-dialog");
  if (!trigger || !dialog || typeof dialog.showModal !== "function") return;

  const form = dialog.querySelector("#contact-form");
  const formWrap = dialog.querySelector(".contact-form-wrap");
  const success = dialog.querySelector(".contact-success");
  const successSummary = dialog.querySelector(".success-summary");
  const status = dialog.querySelector(".form-status");
  const submitBtn = dialog.querySelector(".send-btn");
  const submitLabel = submitBtn.querySelector(".send-label");
  const topicInput = dialog.querySelector('input[name="topic"]');
  const topicButtons = Array.from(
    dialog.querySelectorAll(".topic-pills button"),
  );
  const messageEl = dialog.querySelector("#cf-message");
  const counterEl = dialog.querySelector(".char-count");
  const messageHelp = dialog.querySelector("#cf-message-help");
  const sendAnotherBtn = dialog.querySelector(".send-another");
  const doneBtn = dialog.querySelector(".done-btn");
  const mark = dialog.querySelector(".success-mark");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const EMAIL_RE =
    /^[^\s@]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i;
  let pressStartedOnBackdrop = false;

  dialog.addEventListener(
    "scroll",
    () => dialog.classList.toggle("scrolled", dialog.scrollTop > 4),
    { passive: true },
  );

  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "contact-dialog");

  function setTopic(topic) {
    topicInput.value = topic;
    topicButtons.forEach((btn) =>
      btn.setAttribute("aria-pressed", String(btn.dataset.topic === topic)),
    );
    const hint = TOPIC_HINTS[topic] || TOPIC_HINTS["Full-time role"];
    messageEl.placeholder = hint.placeholder;
    messageHelp.textContent = hint.help;
  }

  topicButtons.forEach((btn) => {
    btn.addEventListener("click", () => setTopic(btn.dataset.topic));
  });

  function updateCounter() {
    const len = messageEl.value.length;
    counterEl.textContent = `${len} / 1500`;
    counterEl.classList.toggle("near", len > 1250);
  }
  messageEl.addEventListener("input", updateCounter);
  updateCounter();

  function clearFieldError(input) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.remove("invalid", "shake");
    input.removeAttribute("aria-invalid");
    const err = field.querySelector(".field-error");
    if (err) err.textContent = "";
  }

  function setFieldError(input, message) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    const err = field.querySelector(".field-error");
    if (err) err.textContent = message;
    if (!reduced.matches) {
      field.classList.remove("shake");
      void field.offsetWidth;
      field.classList.add("shake");
    }
  }

  const inputs = Array.from(
    form.querySelectorAll("input[required], textarea[required]"),
  );
  inputs.forEach((input) => {
    input.addEventListener("input", () => clearFieldError(input));
  });
  // Catch email typos as soon as the visitor leaves the field.
  const emailEl = dialog.querySelector("#cf-email");
  emailEl.addEventListener("blur", () => {
    const value = emailEl.value.trim();
    if (value && !EMAIL_RE.test(value))
      setFieldError(
        emailEl,
        "That email doesn’t look right. Check for typos, e.g. you@company.com.",
      );
  });

  function validate() {
    let firstInvalid = null;
    for (const input of inputs) {
      const value = input.value.trim();
      clearFieldError(input);
      if (!value) {
        setFieldError(input, REQUIRED_MESSAGES[input.id]);
        firstInvalid ??= input;
      } else if (input.type === "email" && !EMAIL_RE.test(value)) {
        setFieldError(
          input,
          "That email doesn’t look right. Check for typos, e.g. you@company.com.",
        );
        firstInvalid ??= input;
      } else if (input.id === "cf-message" && value.length < 10) {
        setFieldError(
          input,
          "Please add a little more detail (at least 10 characters).",
        );
        firstInvalid ??= input;
      }
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function celebrate() {
    if (reduced.matches) return;
    const colors = ["#ff5624", "#ffb072", "#b1fa83", "#fffaf3"];
    for (let i = 0; i < 14; i++) {
      const spark = document.createElement("i");
      spark.className = "spark";
      spark.style.background = colors[i % colors.length];
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
      const dist = 42 + Math.random() * 34;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      mark.append(spark);
      spark
        .animate(
          [
            {
              transform: "translate(-50%,-50%) scale(0.4) rotate(0deg)",
              opacity: 1,
            },
            {
              transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${Math.round(dx * 3)}deg)`,
              opacity: 0,
            },
          ],
          { duration: 680, easing: "cubic-bezier(.16,1,.3,1)" },
        )
        .addEventListener("finish", () => spark.remove());
    }
  }

  function resetToForm() {
    success.hidden = true;
    formWrap.hidden = false;
    status.textContent = "";
    status.classList.remove("error");
    inputs.forEach(clearFieldError);
  }

  function clearForm() {
    form.reset();
    setTopic("Full-time role");
    updateCounter();
  }

  function openDialog() {
    resetToForm();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.classList.remove("scrolled");
    dialog.querySelector("#cf-name").focus({ preventScroll: true });
  }

  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    openDialog();
  });

  const outsideDialog = (e) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };
  dialog.addEventListener("pointerdown", (e) => {
    pressStartedOnBackdrop = e.target === dialog && outsideDialog(e);
  });
  dialog.addEventListener("click", (e) => {
    const startedOutside = pressStartedOnBackdrop;
    pressStartedOnBackdrop = false;
    if (e.target !== dialog || !startedOutside || !outsideDialog(e)) return;
    dialog.close();
  });

  dialog.addEventListener("close", () => {
    trigger.focus();
  });

  sendAnotherBtn.addEventListener("click", () => {
    clearForm();
    resetToForm();
    dialog.querySelector("#cf-name").focus();
  });

  doneBtn.addEventListener("click", () => dialog.close());

  function buildMailtoFallback(name, company, topic, message) {
    const subject = encodeURIComponent(
      `Portfolio inquiry (${topic}) — ${name}${company ? ` · ${company}` : ""}`,
    );
    const signature = `${name}${company ? `\n${company}` : ""}`;
    const body = encodeURIComponent(`${message}\n\n— ${signature}`).replace(
      /%0A/g,
      "%0D%0A",
    );
    return `mailto:vishal2003ggg@gmail.com?subject=${subject}&body=${body}`;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.classList.remove("error");

    if (!validate()) return;

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const company = form.elements.company.value.trim();
    const topic = topicInput.value;
    const message = messageEl.value.trim();
    const botcheck = form.elements.botcheck.checked;

    if (botcheck) {
      formWrap.hidden = true;
      success.hidden = false;
      doneBtn.focus();
      return;
    }

    const fallbackHref = buildMailtoFallback(name, company, topic, message);

    if (!ACCESS_KEY) {
      status.classList.add("error");
      status.innerHTML = `Direct delivery isn’t configured yet. <a href="${fallbackHref}">Send via your email app ↗</a>`;
      return;
    }

    let failed = false;
    submitBtn.disabled = true;
    submitBtn.classList.add("sending");
    submitLabel.textContent = "Sending…";

    try {
      const response = await fetch(WEB3FORMS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          from_name: "Vishal Sharma Portfolio",
          subject: `[Portfolio · ${topic}] New message from ${name}${company ? ` (${company})` : ""}`,
          name,
          email,
          replyto: email,
          company: company || "Not specified",
          topic,
          message,
          botcheck: false,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not deliver message");
      }

      successSummary.textContent = `Thanks, ${name} — your message is in my inbox. I’ll reply to ${email} soon.`;
      clearForm();
      formWrap.hidden = true;
      success.hidden = false;
      celebrate();
      doneBtn.focus();
    } catch {
      status.classList.add("error");
      status.innerHTML = `Couldn’t send right now. Try again or <a href="${fallbackHref}">open your email app ↗</a>`;
      failed = true;
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove("sending");
      submitLabel.textContent = "Send message";
    }
    if (failed && dialog.open) submitBtn.focus();
  });
}
