"use strict";

/* =====================================================
   This file only draws the page.
   All your text and links live in the data folder:
     data/content.json    -> profile, skills, projects, reviews, contact
     data/education.json  -> education and certificates
   ===================================================== */

const CONTENT_FILE = "data/content.json";
const EDUCATION_FILE = "data/education.json";

document.documentElement.classList.add("js");

/* ---------- small helpers ---------- */

function createElement(tagName, options = {}, ...children) {
  const element = document.createElement(tagName);
  for (const [name, value] of Object.entries(options)) {
    if (value === undefined || value === null || value === false) continue;
    if (name === "text") element.textContent = value;
    else if (name === "class") element.className = value;
    else element.setAttribute(name, value);
  }
  for (const child of children.flat()) {
    if (child !== undefined && child !== null) element.append(child);
  }
  return element;
}

function isExternalLink(url) {
  return /^https?:\/\//i.test(url);
}

function createLink(label, url) {
  const attributes = { href: url, text: label };
  if (isExternalLink(url)) {
    attributes.target = "_blank";
    attributes.rel = "noopener";
  }
  return createElement("a", attributes);
}

function createTile(sizeClass, index, ...children) {
  return createElement(
    "article",
    { class: `tile ${sizeClass}`, style: `--i:${index}`, "data-tilt": "" },
    ...children
  );
}

function createTagList(items) {
  return createElement(
    "ul",
    { class: "tags" },
    items.map((item) => createElement("li", { text: item }))
  );
}

function setText(elementId, text) {
  document.getElementById(elementId).textContent = text;
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (status ${response.status})`);
  return response.json();
}

/* ---------- sections ---------- */

function renderHero(owner) {
  document.title = `${owner.name} – ${owner.jobTitle}`;
  setText("logo-name", owner.name);
  setText("footer-name", owner.name);
  setText("footer-year", new Date().getFullYear());
  setText("hero-headline", owner.headline);
  setText("hero-intro", owner.intro);

  const photo = document.getElementById("hero-photo");
  photo.src = owner.photo;
  photo.alt = owner.photoAlt || owner.name;

  const actions = document.getElementById("hero-actions");
  actions.append(
    createElement("a", { class: "btn primary", href: owner.primaryButton.target, text: owner.primaryButton.label }),
    createElement("a", { class: "btn", href: owner.secondaryButton.target, text: owner.secondaryButton.label })
  );

  const badges = document.getElementById("hero-badges");
  owner.heroBadges.slice(0, 3).forEach((badgeText, index) => {
    badges.append(createElement("span", { class: `badge bd${index + 1}`, "aria-hidden": "true", text: badgeText }));
  });
}

function renderHeroCode(codeLines) {
  if (!codeLines || codeLines.length === 0) return;
  const card = document.getElementById("hero-code");
  const pre = createElement("pre");
  const tokenPattern = /("[^"]*")|\b(const|let|var|true|false)\b/g;

  codeLines.forEach((line, lineIndex) => {
    let lastIndex = 0;
    for (const match of line.matchAll(tokenPattern)) {
      if (match.index > lastIndex) pre.append(line.slice(lastIndex, match.index));
      pre.append(createElement("span", { class: match[1] ? "str" : "kw", text: match[0] }));
      lastIndex = match.index + match[0].length;
    }
    pre.append(line.slice(lastIndex));
    if (lineIndex < codeLines.length - 1) pre.append("\n");
  });

  card.append(pre);
  card.hidden = false;
}

function renderHighlights(highlights) {
  const grid = document.getElementById("stats-grid");
  (highlights || []).forEach((item) => {
    grid.append(createElement("div", { class: "stat" }, createElement("b", { text: item.value }), createElement("span", { text: item.label })));
  });
}

function renderServices(services, customService) {
  const grid = document.getElementById("services-grid");
  (services || []).forEach((service, index) => {
    grid.append(
      createTile(
        "s2",
        index,
        createElement("div", {}, createElement("h3", { text: service.title }), createElement("p", { class: "sum", text: service.text })),
        createElement(
          "p",
          { class: "example" },
          "Example: ",
          service.exampleUrl
            ? createElement("a", { href: service.exampleUrl, target: "_blank", rel: "noopener", text: `${service.example} ↗` })
            : createElement("strong", { text: service.example })
        )
      )
    );
  });

  if (customService) {
    grid.append(
      createTile(
        "s6 custom-service",
        (services || []).length,
        createElement(
          "div",
          {},
          createElement("h3", { text: customService.title }),
          createElement("p", { class: "sum", text: customService.text })
        ),
        createElement("div", { class: "links" }, createLink(customService.label, customService.url))
      )
    );
  }
}

function renderProjects(projects, moreProjects) {
  const grid = document.getElementById("projects-grid");

  projects.forEach((project, index) => {
    const screenshot = project.image
      ? createElement(
        "div",
        { class: "shot" },
        createElement("div", { class: "chrome" }, createElement("i"), createElement("i"), createElement("i")),
        createElement("img", { src: project.image, alt: `${project.name} screenshot`, loading: "lazy" })
      )
      : createElement(
        "div",
        { class: "shot", role: "img", "aria-label": `${project.name} screenshot` },
        createElement("div", { class: "chrome" }, createElement("i"), createElement("i"), createElement("i")),
        createElement("div", { class: "screen", text: project.name })
      );

    const links = [];
    if (project.liveUrl) links.push(createLink("Live demo", project.liveUrl));
    if (project.codeUrl) links.push(createLink("Code", project.codeUrl));

    const projectLabel = project.label
      ? createElement("span", { class: "project-label", text: project.label })
      : null;

    grid.append(
      createTile(
        "s2",
        index,
        projectLabel,
        screenshot,
        createElement(
          "div",
          {},
          createElement("h3", { text: project.name }),
          createElement("p", { class: "kicker", text: project.tagline }),
          createElement("p", { class: "sum", text: project.summary })
        ),
        createElement(
          "div",
          {},
          createTagList(project.technologies),
          links.length > 0
            ? createElement("div", { class: "links" }, links)
            : createElement("span", { class: "soon", text: "Links coming soon" })
        )
      )
    );
  });

  if (moreProjects) {
    grid.append(
      createTile(
        "s2 more",
        projects.length,
        createElement("h3", { text: moreProjects.title }),
        createElement("p", { text: moreProjects.text }),
        createElement("div", { class: "links" }, createLink(moreProjects.label, moreProjects.url))
      )
    );
  }
}

const ROAD_ARROWS = {
  wide: '<svg class="road-arrow road-arrow-wide" viewBox="0 0 64 44" aria-hidden="true"><path d="M2 8 C28 8 24 34 54 34"/><polygon points="52,27 52,41 63,34"/></svg>',
  tall: '<svg class="road-arrow road-arrow-tall" viewBox="0 0 60 56" aria-hidden="true"><path d="M14 2 C14 28 46 22 46 44"/><polygon points="39,41 53,41 46,54"/></svg>',
};

function createRoadArrow(kind) {
  const holder = document.createElement("span");
  holder.innerHTML = ROAD_ARROWS[kind];
  return holder.firstElementChild;
}

function renderProcess(process) {
  if (!process) return;
  const grid = document.getElementById("process-grid");
  process.steps.forEach((step, index) => {
    const isLastStep = index === process.steps.length - 1;
    grid.append(
      createElement(
        "div",
        { class: "road-step" },
        createTile(
          "road-card",
          index,
          createElement("span", { class: "road-num", "aria-hidden": "true", text: String(index + 1) }),
          createElement("h3", { text: step.title }),
          createElement("p", { class: "sum", text: step.text })
        ),
        isLastStep ? null : createRoadArrow("wide"),
        isLastStep ? null : createRoadArrow("tall")
      )
    );
  });
  setText("process-note", process.note || "");
  document.getElementById("process-note").hidden = !process.note;
}

function renderFaq(faqItems) {
  const list = document.getElementById("faq-list");
  (faqItems || []).forEach((item) => {
    list.append(
      createElement(
        "details",
        { class: "faq-item" },
        createElement("summary", { text: item.question }),
        createElement("p", { text: item.answer }),
        item.link ? createElement("a", { class: "faq-link", href: item.link.url, text: `${item.link.label} →` }) : null
      )
    );
  });
  const hasFaq = Boolean(faqItems && faqItems.length > 0);
  document.getElementById("faq").hidden = !hasFaq;
  document.getElementById("nav-faq").hidden = !hasFaq;
}

function renderSkills(skillGroups) {
  const grid = document.getElementById("skills-grid");
  skillGroups.forEach((group, index) => {
    grid.append(
      createTile(
        "s2",
        index,
        createElement("h3", { text: group.groupName }),
        createElement(
          "div",
          { class: "chips" },
          group.skills.map((skill) => createElement("span", { text: skill }))
        )
      )
    );
  });
}

function renderReviews(reviews) {
  const section = document.getElementById("reviews");
  const navLink = document.getElementById("nav-reviews");
  if (!reviews || reviews.length === 0) {
    section.hidden = true;
    navLink.hidden = true;
    return;
  }
  section.hidden = false;
  navLink.hidden = false;

  const grid = document.getElementById("reviews-grid");
  reviews.forEach((review, index) => {
    const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
    const stars = rating
      ? createElement("div", { class: "stars", role: "img", "aria-label": `${rating} out of 5 stars`, text: "★".repeat(rating) + "☆".repeat(5 - rating) })
      : null;
    const person = createElement(
      "div",
      { class: "person" },
      createElement("span", { class: "avatar", "aria-hidden": "true", text: review.name.trim().charAt(0).toUpperCase() }),
      createElement("div", {}, createElement("b", { text: review.name }), review.role ? createElement("span", { text: review.role }) : null)
    );
    const sampleLabel = review.sample ? createElement("span", { class: "project-label", text: "Sample review" }) : null;

    grid.append(
      createTile(
        review.sample ? "s2 review has-label" : "s2 review",
        index,
        sampleLabel,
        createElement("div", {}, stars, createElement("p", { class: "quote", text: review.quote })),
        createElement("div", {}, review.project ? createTagList([review.project]) : null, person)
      )
    );
  });
}

function renderAbout(about) {
  const grid = document.getElementById("about-grid");
  grid.append(
    createTile(
      "s4",
      0,
      createElement("p", { class: "big", text: about.story }),
      createElement("p", { class: "small", text: `${about.currentWork}. Currently learning ${about.currentlyLearning}.` })
    ),
    createTile(
      "s2 status",
      1,
      createElement("div", { class: "live" }, createElement("i"), about.status),
      createElement(
        "div",
        {},
        createElement("h3", { text: about.location }),
        createElement("p", { text: about.statusNote }),
        about.availabilityLine ? createElement("p", { class: "availability", text: about.availabilityLine }) : null
      )
    )
  );
}

function renderEducation(educationItems) {
  const grid = document.getElementById("education-grid");
  educationItems.forEach((item, index) => {
    grid.append(
      createTile(
        "s3",
        index,
        createElement(
          "div",
          { class: "edu-item" },
          createElement("b", { text: `${item.title}, ${item.place}` }),
          createElement("span", { text: `${item.period}. ${item.about}` })
        )
      )
    );
  });
}

function renderCertificates(certificates) {
  const grid = document.getElementById("certificates-grid");
  certificates.forEach((certificate, index) => {
    const viewButton = certificate.image
      ? createElement("button", { type: "button", class: "view-btn", text: "View certificate" })
      : null;
    if (viewButton) viewButton.addEventListener("click", () => openCertificate(certificate));

    grid.append(
      createTile(
        "s2",
        index,
        createElement(
          "div",
          { class: "cert-info" },
          createElement("b", { text: certificate.title }),
          createElement("span", { text: `${certificate.issuedBy}, ${certificate.date}` })
        ),
        viewButton
      )
    );
  });
}

const ICONS = {
  github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932zm-1.29 19.494h2.039L6.486 3.24H4.298z"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>',
};

function pickIconName(link) {
  if (link.icon && ICONS[link.icon]) return link.icon;
  const label = link.label.toLowerCase();
  if (label.includes("github")) return "github";
  if (label.includes("linkedin")) return "linkedin";
  if (label === "x" || label.includes("twitter")) return "x";
  if (label.includes("whatsapp")) return "whatsapp";
  if (label.includes("resume") || label.includes("cv")) return "resume";
  return "link";
}

function createSocialIcon(link) {
  const anchor = createElement("a", { class: "social-icon", href: link.url, "aria-label": link.label, title: link.label });
  if (isExternalLink(link.url)) {
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noopener");
  }
  const holder = document.createElement("span");
  holder.innerHTML = ICONS[pickIconName(link)];
  anchor.append(holder.firstElementChild);
  return anchor;
}

/* ---------- floating WhatsApp button ----------
   data/content.json -> contact.whatsapp.number
   Add the number (digits with country code, no + or spaces, example 923001234567) and the button appears.
   Leave the number empty and nothing is shown. */
function renderWhatsAppButton(whatsapp) {
  const number = whatsapp ? String(whatsapp.number || "").replace(/\D/g, "") : "";
  if (!number) return;

  const messagePart = whatsapp.message ? `?text=${encodeURIComponent(whatsapp.message)}` : "";
  const button = createElement("a", {
    class: "whatsapp-button",
    href: `https://wa.me/${number}${messagePart}`,
    target: "_blank",
    rel: "noopener",
    "aria-label": "Chat on WhatsApp",
  });
  const holder = document.createElement("span");
  holder.innerHTML = ICONS.whatsapp;
  button.append(holder.firstElementChild);

  const wrapper = createElement("div", { class: "whatsapp-float" }, createElement("span", { class: "whatsapp-tip", text: "Chat on WhatsApp" }), button);
  document.body.append(wrapper);
}

// social icons, plus a WhatsApp icon once a number is added
function contactIconLinks(contact) {
  const number = contact.whatsapp ? String(contact.whatsapp.number || "").replace(/\D/g, "") : "";
  return number ? [...contact.links, { label: "WhatsApp", url: `https://wa.me/${number}` }] : contact.links;
}

function renderContact(contact) {
  setText("contact-intro", contact.intro);
  const grid = document.getElementById("contact-grid");
  grid.append(
    createTile(
      "s4",
      0,
      createElement("h3", { text: "Email" }),
      createElement("a", {
        class: "mail",
        href: `mailto:${contact.email}${contact.emailSubject ? `?subject=${encodeURIComponent(contact.emailSubject)}` : ""}`,
        text: contact.email,
      }),
      contact.emailHint ? createElement("p", { class: "sum", text: contact.emailHint }) : null
    ),
    createTile(
      "s2",
      1,
      createElement("h3", { text: "Find me online" }),
      createElement("div", { class: "social-icons" }, contactIconLinks(contact).map(createSocialIcon))
    )
  );
}

/* ---------- auto slider (reviews and projects) ---------- */

function makeSlider(grid, label, secondsPerSlide) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tiles = [...grid.children];
  if (tiles.length < 2) return;
  tiles.forEach((tile) => tile.classList.add("in"));
  grid.classList.remove("bento");
  grid.classList.add("slider-track");

  const slider = createElement("div", { class: "slider", role: "region", "aria-roledescription": "carousel", "aria-label": label });
  grid.replaceWith(slider);

  const dots = createElement("div", { class: "slider-dots" });
  const pauseButton = createElement("button", { type: "button", class: "slider-arrow", "aria-label": "Pause slider", text: "❚❚" });
  const previousButton = createElement("button", { type: "button", class: "slider-arrow", "aria-label": "Previous", text: "←" });
  const nextButton = createElement("button", { type: "button", class: "slider-arrow", "aria-label": "Next", text: "→" });
  const controls = createElement(
    "div",
    { class: "slider-controls" },
    dots,
    createElement("div", { class: "slider-arrows" }, pauseButton, previousButton, nextButton)
  );
  slider.append(grid, controls);

  const glideMilliseconds = 1100;
  let timer = null;
  let userPaused = false;
  let glideFrame = null;

  const stepWidth = () => tiles[1].offsetLeft - tiles[0].offsetLeft;
  const lastIndex = () => Math.max(0, Math.round((grid.scrollWidth - grid.clientWidth) / stepWidth()));
  const currentIndex = () => Math.round(grid.scrollLeft / stepWidth());

  function stopGlide() {
    cancelAnimationFrame(glideFrame);
    grid.style.scrollSnapType = "";
  }

  function goTo(index) {
    const targetLeft = index * stepWidth();
    cancelAnimationFrame(glideFrame);
    if (reducedMotion) {
      grid.scrollLeft = targetLeft;
      return;
    }
    const startLeft = grid.scrollLeft;
    const startTime = performance.now();
    grid.style.scrollSnapType = "none";
    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / glideMilliseconds);
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      grid.scrollLeft = startLeft + (targetLeft - startLeft) * eased;
      if (progress < 1) glideFrame = requestAnimationFrame(step);
      else grid.style.scrollSnapType = "";
    };
    glideFrame = requestAnimationFrame(step);
  }

  function updateDots() {
    const index = currentIndex();
    [...dots.children].forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === index));
  }

  function buildDots() {
    const last = lastIndex();
    controls.hidden = last === 0;
    dots.replaceChildren();
    for (let index = 0; index <= last; index++) {
      const dot = createElement("button", { type: "button", "aria-label": `Go to slide ${index + 1}` });
      dot.addEventListener("click", () => goTo(index));
      dots.append(dot);
    }
    updateDots();
  }

  function advance() {
    const last = lastIndex();
    goTo(currentIndex() >= last ? 0 : currentIndex() + 1);
  }

  function startAuto() {
    if (reducedMotion || userPaused || timer || lastIndex() === 0) return;
    timer = setInterval(advance, secondsPerSlide * 1000);
  }

  function stopAuto() {
    clearInterval(timer);
    timer = null;
  }

  pauseButton.addEventListener("click", () => {
    userPaused = !userPaused;
    pauseButton.textContent = userPaused ? "▶" : "❚❚";
    pauseButton.setAttribute("aria-label", userPaused ? "Play slider" : "Pause slider");
    if (userPaused) stopAuto();
    else startAuto();
  });
  previousButton.addEventListener("click", () => goTo(Math.max(0, currentIndex() - 1)));
  nextButton.addEventListener("click", advance);
  grid.addEventListener("scroll", updateDots, { passive: true });
  grid.addEventListener("touchstart", stopGlide, { passive: true });
  grid.addEventListener("wheel", stopGlide, { passive: true });

  // the slider stops while the mouse is on it or a button has focus, and continues when it leaves
  slider.addEventListener("pointerenter", stopAuto);
  slider.addEventListener("pointerleave", startAuto);
  slider.addEventListener("focusin", stopAuto);
  slider.addEventListener("focusout", startAuto);
  slider.addEventListener("touchstart", stopAuto, { passive: true });
  slider.addEventListener("touchend", () => setTimeout(startAuto, 6000), { passive: true });

  new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? startAuto() : stopAuto()));
  }).observe(slider);

  addEventListener("resize", () => {
    buildDots();
    stopAuto();
    startAuto();
  });
  buildDots();
}

/* ---------- certificate viewer (whole certificate fits first, then zoom in / out) ---------- */

const certificateDialog = document.getElementById("certificate-dialog");
const certificateImage = document.getElementById("certificate-image");
const certificateBody = certificateDialog.querySelector(".dialog-body");
const certificateZoomLabel = document.getElementById("certificate-zoom-level");

const CERTIFICATE_MIN_ZOOM = 1;
const CERTIFICATE_MAX_ZOOM = 4;
const CERTIFICATE_ZOOM_STEP = 0.5;
let certificateZoom = 1;

// width (in pixels) at which the whole certificate fits inside the viewer
function certificateFitWidth() {
  const styles = getComputedStyle(certificateBody);
  const availableWidth = certificateBody.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
  const availableHeight = certificateBody.clientHeight - parseFloat(styles.paddingTop) - parseFloat(styles.paddingBottom);
  const imageWidth = certificateImage.naturalWidth || availableWidth;
  const imageHeight = certificateImage.naturalHeight || availableHeight;
  const borderSize = 2; // the image has a 1px border on each side
  return imageWidth * Math.min((availableWidth - borderSize) / imageWidth, (availableHeight - borderSize) / imageHeight);
}

function setCertificateZoom(newZoom, keepCenter = true) {
  const previousZoom = certificateZoom;
  const centerX = (certificateBody.scrollLeft + certificateBody.clientWidth / 2) / certificateBody.scrollWidth;
  const centerY = (certificateBody.scrollTop + certificateBody.clientHeight / 2) / certificateBody.scrollHeight;

  certificateZoom = Math.min(CERTIFICATE_MAX_ZOOM, Math.max(CERTIFICATE_MIN_ZOOM, newZoom));
  certificateImage.style.width = `${certificateFitWidth() * certificateZoom}px`;
  certificateZoomLabel.textContent = `${Math.round(certificateZoom * 100)}%`;
  certificateBody.classList.toggle("zoomed", certificateZoom > 1);

  if (certificateZoom === 1) {
    certificateBody.scrollLeft = 0;
    certificateBody.scrollTop = 0;
  } else if (keepCenter && previousZoom !== certificateZoom) {
    certificateBody.scrollLeft = centerX * certificateBody.scrollWidth - certificateBody.clientWidth / 2;
    certificateBody.scrollTop = centerY * certificateBody.scrollHeight - certificateBody.clientHeight / 2;
  }
  document.getElementById("certificate-zoom-out").disabled = certificateZoom <= CERTIFICATE_MIN_ZOOM;
  document.getElementById("certificate-zoom-in").disabled = certificateZoom >= CERTIFICATE_MAX_ZOOM;
}

function openCertificate(certificate) {
  setText("certificate-title", certificate.title);
  setText("certificate-caption", `${certificate.issuedBy}, ${certificate.date}`);
  certificateImage.alt = `${certificate.title} certificate`;
  document.getElementById("certificate-open").href = certificate.image;
  certificateImage.removeAttribute("style");
  certificateZoom = 1;
  certificateImage.onload = () => setCertificateZoom(1, false);
  certificateImage.src = certificate.image;
  certificateDialog.showModal();
  if (certificateImage.complete && certificateImage.naturalWidth) setCertificateZoom(1, false);
}

document.getElementById("certificate-close").addEventListener("click", () => certificateDialog.close());
document.getElementById("certificate-zoom-in").addEventListener("click", () => setCertificateZoom(certificateZoom + CERTIFICATE_ZOOM_STEP));
document.getElementById("certificate-zoom-out").addEventListener("click", () => setCertificateZoom(certificateZoom - CERTIFICATE_ZOOM_STEP));
document.getElementById("certificate-zoom-fit").addEventListener("click", () => setCertificateZoom(1, false));
certificateDialog.addEventListener("click", (event) => {
  if (event.target === certificateDialog) certificateDialog.close();
});
certificateDialog.addEventListener("keydown", (event) => {
  if (event.key === "+" || event.key === "=") setCertificateZoom(certificateZoom + CERTIFICATE_ZOOM_STEP);
  if (event.key === "-") setCertificateZoom(certificateZoom - CERTIFICATE_ZOOM_STEP);
  if (event.key === "0") setCertificateZoom(1, false);
});
// double click: fit <-> 200%
certificateImage.addEventListener("dblclick", () => setCertificateZoom(certificateZoom > 1 ? 1 : 2, false));
// Ctrl + mouse wheel zooms
certificateBody.addEventListener(
  "wheel",
  (event) => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    setCertificateZoom(certificateZoom + (event.deltaY < 0 ? 0.25 : -0.25));
  },
  { passive: false }
);
// drag with the mouse to move around when zoomed in (touch uses normal finger scrolling)
let dragStart = null;
certificateBody.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || certificateZoom <= 1) return;
  dragStart = { x: event.clientX, y: event.clientY, left: certificateBody.scrollLeft, top: certificateBody.scrollTop };
  certificateBody.setPointerCapture(event.pointerId);
  certificateBody.classList.add("dragging");
});
certificateBody.addEventListener("pointermove", (event) => {
  if (!dragStart) return;
  certificateBody.scrollLeft = dragStart.left - (event.clientX - dragStart.x);
  certificateBody.scrollTop = dragStart.top - (event.clientY - dragStart.y);
});
const stopCertificateDrag = () => {
  dragStart = null;
  certificateBody.classList.remove("dragging");
};
certificateBody.addEventListener("pointerup", stopCertificateDrag);
certificateBody.addEventListener("pointercancel", stopCertificateDrag);
addEventListener("resize", () => {
  if (certificateDialog.open) setCertificateZoom(certificateZoom, false);
});

/* ---------- motion (3D tilt and reveal) ---------- */

const isSmallScreen = () => matchMedia("(max-width: 860px)").matches;

function setupMotion() {
  const tiles = document.querySelectorAll(".tile");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  tiles.forEach((tile) => revealObserver.observe(tile));

  const hasMouse = matchMedia("(pointer: fine)").matches;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!hasMouse || reducedMotion) return;
  setupCursor();

  tiles.forEach((tile) => {
    tile.addEventListener("pointermove", (event) => {
      if (isSmallScreen()) return;
      const box = tile.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      tile.style.setProperty("--sx", `${x}px`);
      tile.style.setProperty("--sy", `${y}px`);
      tile.style.transform = `rotateY(${(x / box.width - 0.5) * 8}deg) rotateX(${-(y / box.height - 0.5) * 8}deg) translateZ(0)`;
    });
    tile.addEventListener("pointerleave", () => {
      tile.style.transform = "";
    });
  });

  const heroTilt = document.getElementById("tilt");
  addEventListener("pointermove", (event) => {
    if (isSmallScreen()) return;
    const px = event.clientX / innerWidth - 0.5;
    const py = event.clientY / innerHeight - 0.5;
    heroTilt.style.transform = `rotateY(${px * 40}deg) rotateX(${-py * 40}deg)`;
  });
  // when the mouse leaves the page, the photo card goes back to straight
  const resetHeroTilt = () => {
    heroTilt.style.transform = "";
  };
  document.addEventListener("mouseout", (event) => {
    if (!event.relatedTarget) resetHeroTilt();
  });
  addEventListener("blur", resetHeroTilt);
}

/* ---------- cursor: dot + following circle (the normal cursor stays) ---------- */

function setupCursor() {
  const dot = createElement("div", { class: "cursor-dot", "aria-hidden": "true" });
  const ring = createElement("div", { class: "cursor-ring", "aria-hidden": "true" });
  document.body.append(ring, dot);

  let pointerX = -100;
  let pointerY = -100;
  let ringX = -100;
  let ringY = -100;

  addEventListener("pointermove", (event) => {
    if (isSmallScreen()) return;
    if (!document.body.classList.contains("cursor-on")) {
      ringX = event.clientX;
      ringY = event.clientY;
      document.body.classList.add("cursor-on");
    }
    pointerX = event.clientX;
    pointerY = event.clientY;
    dot.style.transform = `translate(${pointerX}px, ${pointerY}px)`;
    ring.classList.toggle("hover", Boolean(event.target.closest("a, button, .tile, .chips span")));
  });
  document.addEventListener("mouseout", (event) => {
    if (!event.relatedTarget) document.body.classList.remove("cursor-on");
  });
  addEventListener("pointerdown", () => ring.classList.add("press"));
  addEventListener("pointerup", () => ring.classList.remove("press"));

  function followPointer() {
    ringX += (pointerX - ringX) * 0.18;
    ringY += (pointerY - ringY) * 0.18;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    requestAnimationFrame(followPointer);
  }
  followPointer();
}

/* ---------- light background: twinkling stars and an occasional falling star ---------- */

function startStarfield() {
  const canvas = document.getElementById("stars");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const accentColor = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#2BFF88";
  const accentRgb = (/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(accentColor) || []).slice(1).map((value) => parseInt(value, 16));
  const [accentRed, accentGreen, accentBlue] = accentRgb.length === 3 ? accentRgb : [255, 255, 255];

  let width = 0;
  let height = 0;
  let stars = [];
  let fallingStars = [];
  let nextFallingStarTime = 2500;
  let lastDrawTime = 0;

  function createStars() {
    const count = Math.max(30, Math.min(70, Math.floor((width * height) / 24000)));
    stars = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 0.8 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.6 + Math.random() * 1.2,
      fallSpeed: 2 + Math.random() * 5,
      usesAccent: index % 6 === 0,
    }));
  }

  function drawStars(seconds, delta) {
    stars.forEach((star) => {
      if (!reducedMotion) {
        star.y += star.fallSpeed * delta;
        if (star.y > height + 2) {
          star.y = -2;
          star.x = Math.random() * width;
        }
      }
      context.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(seconds * star.twinkleSpeed + star.phase));
      context.fillStyle = star.usesAccent ? accentColor : "#E9F5EE";
      context.fillRect(star.x, star.y, star.size, star.size);
    });
    context.globalAlpha = 1;
  }

  function drawFallingStars(delta) {
    fallingStars = fallingStars.filter((star) => star.y < height + star.length && star.x > -star.length);
    fallingStars.forEach((star) => {
      star.x -= 0.55 * star.speed * delta;
      star.y += 0.84 * star.speed * delta;
      const tailX = star.x + 0.55 * star.length;
      const tailY = star.y - 0.84 * star.length;
      const gradient = context.createLinearGradient(tailX, tailY, star.x, star.y);
      gradient.addColorStop(0, `rgba(${accentRed}, ${accentGreen}, ${accentBlue}, 0)`);
      gradient.addColorStop(1, `rgba(${accentRed}, ${accentGreen}, ${accentBlue}, 0.8)`);
      context.strokeStyle = gradient;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(star.x, star.y);
      context.stroke();
    });
  }

  function resize() {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
    createStars();
    if (reducedMotion) drawStars(0, 0);
  }

  function frame(time) {
    requestAnimationFrame(frame);
    if (document.hidden || time - lastDrawTime < 33) return;
    const delta = Math.min((time - lastDrawTime) / 1000, 0.1);
    lastDrawTime = time;
    context.clearRect(0, 0, width, height);
    drawStars(time / 1000, delta);
    if (time > nextFallingStarTime && fallingStars.length < 3) {
      fallingStars.push({ x: width * (0.15 + Math.random() * 0.85), y: -40 - Math.random() * 60, speed: 380 + Math.random() * 180, length: 110 + Math.random() * 80 });
      nextFallingStarTime = time + 1200 + Math.random() * 2600;
    }
    drawFallingStars(delta);
  }

  addEventListener("resize", resize);
  resize();
  if (!reducedMotion) requestAnimationFrame(frame);
}

/* ---------- menu (mobile) and the "More" dropdown ---------- */

function setupMenu() {
  const header = document.querySelector("header");
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  const moreWrapper = document.querySelector(".nav-more");
  const moreToggle = document.getElementById("nav-more-toggle");
  const closeDelayMilliseconds = 180;
  let closeTimer = null;

  const setOpen = (open) => {
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  const setMoreOpen = (open) => {
    clearTimeout(closeTimer);
    moreWrapper.classList.toggle("open", open);
    moreToggle.setAttribute("aria-expanded", String(open));
  };
  const closeMoreSoon = () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => setMoreOpen(false), closeDelayMilliseconds);
  };

  toggle.addEventListener("click", () => setOpen(!header.classList.contains("menu-open")));

  // mouse: opens when the pointer is on "More", closes shortly after it leaves
  moreWrapper.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setMoreOpen(true);
  });
  moreWrapper.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") closeMoreSoon();
  });
  // click / tap / keyboard (Enter, Space): mouse click keeps it open, touch and keyboard toggle it
  moreToggle.addEventListener("click", (event) => {
    const isMouseClick = event.pointerType === "mouse";
    setMoreOpen(isMouseClick ? true : !moreWrapper.classList.contains("open"));
  });
  moreWrapper.addEventListener("focusout", (event) => {
    if (!moreWrapper.contains(event.relatedTarget)) closeMoreSoon();
  });

  // any menu link: close both menus
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setOpen(false);
      setMoreOpen(false);
    }
  });
  // click anywhere else on the page closes "More"
  document.addEventListener("pointerdown", (event) => {
    if (!moreWrapper.contains(event.target)) setMoreOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
      setMoreOpen(false);
    }
  });
  matchMedia("(min-width: 1081px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

/* ---------- tabs (education / certificates) ---------- */

function setupTabs() {
  const tabs = [...document.querySelectorAll(".tab")];
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((otherTab) => {
        const isSelected = otherTab === tab;
        otherTab.setAttribute("aria-selected", String(isSelected));
        const panel = document.getElementById(otherTab.getAttribute("aria-controls"));
        panel.hidden = !isSelected;
        if (isSelected) panel.querySelectorAll(".tile").forEach((tile) => tile.classList.add("in"));
      });
    });
  });
}

/* ---------- start ---------- */

function showLoadError(error) {
  console.error(error);
  document.querySelector("main").replaceChildren(
    createElement(
      "div",
      { class: "load-error" },
      createElement("h2", { text: "The data files could not be loaded" }),
      createElement("p", {
        text: "Open this folder with the Live Server extension in VS Code (right click index.html, then Open with Live Server). Double clicking index.html does not work because the browser blocks reading the JSON files.",
      }),
      createElement("p", {}, createElement("code", { text: String(error.message) }))
    )
  );
}

async function startPortfolio() {
  try {
    const [content, educationData] = await Promise.all([loadJson(CONTENT_FILE), loadJson(EDUCATION_FILE)]);
    renderHero(content.owner);
    renderHeroCode(content.owner.heroCode);
    renderHighlights(content.highlights);
    renderProjects(content.projects, content.moreProjects);
    renderServices(content.services, content.customService);
    renderProcess(content.process);
    renderSkills(content.skills);
    renderReviews(content.reviews);
    const layout = content.layout || {};
    const slideSeconds = layout.slideSeconds || 5;
    if (layout.projectsSlider) makeSlider(document.getElementById("projects-grid"), "Projects", slideSeconds);
    if (layout.reviewsSlider && content.reviews && content.reviews.length > 0) makeSlider(document.getElementById("reviews-grid"), "Reviews", slideSeconds);
    renderAbout(content.about);
    renderEducation(educationData.education);
    renderCertificates(educationData.certificates);
    renderFaq(content.faq);
    renderContact(content.contact);
    renderWhatsAppButton(content.contact.whatsapp);
    setupMotion();
  } catch (error) {
    showLoadError(error);
  }
}

setupMenu();
setupTabs();
startPortfolio();
startStarfield();
