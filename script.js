(() => {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const themeButton = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const themeIcon = document.getElementById("theme-icon");

  function setTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === "dark";
    themeLabel.textContent = dark ? "Claro" : "Oscuro";
    themeIcon.textContent = dark ? "☀" : "☾";
    themeButton.setAttribute("aria-label", dark ? "Activar modo claro" : "Activar modo oscuro");
    try { localStorage.setItem("facusecx-theme-v2", theme); } catch (_) {}
  }

  let savedTheme;
  try { savedTheme = localStorage.getItem("facusecx-theme-v2"); } catch (_) {}
  setTheme(savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark");

  themeButton.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    drawGlobe();
  });

  const menuButton = document.getElementById("menu-toggle");
  const navigation = document.getElementById("navigation");
  function closeMenu() {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
  }

  menuButton.addEventListener("click", () => {
    const open = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });

  navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  if ("IntersectionObserver" in window) {
    root.classList.add("js");
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));
  }

  const typing = document.getElementById("typing");
  const phrases = ["Hello World", "Ciberseguridad", "Automatización de sistemas", "Administración de datos"];
  let phraseIndex = 0;
  let characterIndex = phrases[0].length;
  let deleting = false;
  let typingTimer;

  function typeNext() {
    if (reducedMotion.matches) {
      typing.textContent = "Hello World";
      return;
    }

    const phrase = phrases[phraseIndex];
    let delay;

    if (!deleting && characterIndex === phrase.length) {
      deleting = true;
      delay = 1600;
    } else if (deleting && characterIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 350;
    } else {
      characterIndex += deleting ? -1 : 1;
      typing.textContent = phrases[phraseIndex].slice(0, characterIndex);
      delay = deleting ? 38 : 85;
    }

    typingTimer = window.setTimeout(typeNext, delay);
  }

  typeNext();

// FACUSECX-GLOBE-ADAPTER-START
  function drawGlobe() {
    window.dispatchEvent(new Event("facusecx-theme-change"));
  }

  reducedMotion.addEventListener("change", () => {
    clearTimeout(typingTimer);

    if (reducedMotion.matches) {
      typing.textContent = "Hello World";
    } else {
      phraseIndex = 0;
      characterIndex = 0;
      deleting = false;
      typeNext();
    }
  });
// FACUSECX-GLOBE-ADAPTER-END
})();
// FACUSECX-POLISH-START
(() => {
  "use strict";

  const strip = document.querySelector(".tech-strip");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (strip && "IntersectionObserver" in window && !reduced.matches) {
    strip.classList.add("tech-enhanced");

    strip.querySelectorAll(".tech-chip").forEach((chip, index) => {
      chip.style.setProperty("--tech-delay", `${index * 80}ms`);
    });

    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        strip.classList.add("is-inview");
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(strip);

    reduced.addEventListener("change", () => {
      if (reduced.matches) {
        strip.classList.add("is-inview");
        observer.disconnect();
      }
    });
  }


})();
// FACUSECX-POLISH-END
// FACUSECX-SCROLL-FIX-START
(() => {
  "use strict";

  const section = document.getElementById("enfoque");
  if (!section || !("IntersectionObserver" in window)) return;

  const targets = [
    ...section.querySelectorAll(".section-heading, .focus-card")
  ];

  if (!targets.length) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let observer;

  targets.forEach((element, index) => {
    element.classList.add("focus-reveal");
    element.style.setProperty(
      "--focus-delay",
      `${Math.min(index * 85, 255)}ms`
    );
  });

  function initializeFocusAnimation() {
    if (observer) observer.disconnect();

    if (reduced.matches) {
      section.classList.remove("focus-motion-ready");
      targets.forEach(element => element.classList.add("focus-in-view"));
      return;
    }

    section.classList.add("focus-motion-ready");
    targets.forEach(element => element.classList.remove("focus-in-view"));

    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.18) {
          entry.target.classList.add("focus-in-view");
        } else if (!entry.isIntersecting) {
          entry.target.classList.remove("focus-in-view");
        }
      });
    }, {
      threshold: [0, 0.18]
    });

    targets.forEach(element => observer.observe(element));
  }

  initializeFocusAnimation();
  reduced.addEventListener("change", initializeFocusAnimation);
})();
// FACUSECX-SCROLL-FIX-END
// FACUSECX-REPEAT-MOTION-START
(() => {
  "use strict";

  if (!("IntersectionObserver" in window)) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const definitions = [
    {
      root: document.getElementById("proyectos"),
      selector: ".projects-heading, .showcase-card",
      stagger: 45
    },
    {
      root: document.querySelector(".tech-strip"),
      selector: ".tech-strip-inner > span, .tech-chip",
      stagger: 65
    }
  ];

  const groups = definitions
    .filter(group => group.root)
    .map(group => ({
      ...group,
      items: [...group.root.querySelectorAll(group.selector)]
    }))
    .filter(group => group.items.length);

  if (!groups.length) return;

  const allItems = [];

  groups.forEach(group => {
    group.items.forEach((element, index) => {
      element.classList.add("repeat-motion-item");
      element.style.setProperty(
        "--repeat-delay",
        `${Math.min(index * group.stagger, 200)}ms`
      );
      allItems.push(element);
    });
  });

  let observer;

  function initializeRepeatedAnimations() {
    if (observer) observer.disconnect();

    if (reduced.matches) {
      groups.forEach(group => {
        group.root.classList.remove("repeat-motion-ready");
      });

      allItems.forEach(element => {
        element.classList.add("repeat-motion-visible");
      });

      return;
    }

    groups.forEach(group => {
      group.root.classList.add("repeat-motion-ready");
    });

    allItems.forEach(element => {
      element.classList.remove("repeat-motion-visible");
    });

    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.14) {
          entry.target.classList.add("repeat-motion-visible");
        } else if (!entry.isIntersecting) {
          entry.target.classList.remove("repeat-motion-visible");
        }
      });
    }, {
      threshold: [0, 0.14]
    });

    allItems.forEach(element => observer.observe(element));
  }

  initializeRepeatedAnimations();
  reduced.addEventListener("change", initializeRepeatedAnimations);
})();
// FACUSECX-REPEAT-MOTION-END
// FACUSECX-CODE-TERMINAL-START
(() => {
  "use strict";

  const section = document.getElementById("codigo");
  const code = document.getElementById("profile-code");
  const panel = section?.querySelector(".code-terminal");

  if (!section || !code || !panel) return;

  const source = code.textContent.trimEnd();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  let timer;
  let observer;
  let active = false;
  let position = 0;

  function render(text) {
    const fragment = document.createDocumentFragment();
    const expression = /("(?:\\.|[^"\\])*")(\s*:)?/g;

    let previous = 0;
    let match;

    while ((match = expression.exec(text)) !== null) {
      fragment.appendChild(
        document.createTextNode(text.slice(previous, match.index))
      );

      const token = document.createElement("span");
      token.className = match[2]
        ? "terminal-json-key"
        : "terminal-json-value";
      token.textContent = match[1];
      fragment.appendChild(token);

      if (match[2]) {
        fragment.appendChild(document.createTextNode(match[2]));
      }

      previous = match.index + match[0].length;
    }

    fragment.appendChild(document.createTextNode(text.slice(previous)));
    code.replaceChildren(fragment);
  }

  function stop() {
    clearTimeout(timer);
    active = false;
  }

  function typeNext() {
    if (!active) return;

    if (document.hidden) {
      timer = setTimeout(typeNext, 200);
      return;
    }

    position++;
    render(source.slice(0, position));

    if (position < source.length) {
      const character = source[position - 1];
      const delay = character === "\n" ? 100 : 22;
      timer = setTimeout(typeNext, delay);
    }
  }

  function start() {
    if (active) return;

    active = true;
    position = 0;
    render("");
    section.classList.add("is-terminal-visible");
    timer = setTimeout(typeNext, 220);
  }

  function initialize() {
    stop();
    if (observer) observer.disconnect();

    if (reduced.matches || !("IntersectionObserver" in window)) {
      section.classList.remove("terminal-enhanced");
      section.classList.add("is-terminal-visible");
      render(source);
      return;
    }

    section.classList.add("terminal-enhanced");
    section.classList.remove("is-terminal-visible");
    render("");

    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.18) {
          start();
        } else if (!entry.isIntersecting) {
          stop();
          section.classList.remove("is-terminal-visible");
        }
      });
    }, {
      threshold: [0, 0.18]
    });

    observer.observe(panel);
  }

  initialize();
  reduced.addEventListener("change", initialize);
})();
// FACUSECX-CODE-TERMINAL-END