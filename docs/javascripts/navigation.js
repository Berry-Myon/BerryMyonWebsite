(() => {
  const purposes = {
    course: "课程与实验",
    research: "论文与科研",
    work: "工作与实习",
    cosplay: "Cosplay 与漫展",
    friends: "竞赛与友人",
    about: "关于本站",
  };

  for (const link of document.querySelectorAll(".map-marker, .md-tabs__link, .md-nav__link[href]")) {
    const section = new URL(link.href).pathname.split("/").at(-2);
    if (!purposes[section]) continue;
    const hint = document.createElement("span");
    hint.className = "section-purpose";
    hint.textContent = purposes[section];
    hint.setAttribute("aria-hidden", "true");
    link.setAttribute("aria-label", link.textContent.trim() + "：" + hint.textContent);
    link.append(hint);
  }

  const index = document.querySelector(".course-index");
  if (!index) return;

  const compact = matchMedia("(max-width: 56em)");
  const controls = index.querySelector(".course-index__controls");
  const buttons = [...controls.querySelectorAll("button")];
  const panels = buttons.map(button => document.getElementById(button.getAttribute("aria-controls")));
  controls.hidden = false;

  // 只滚动目录内部，避免打开目录时正文跟着跳动。
  function reveal(link) {
    if (!link) return;
    const panel = link.closest("nav");
    const box = panel.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) {
      panel.scrollTop += item.top - box.top - box.height / 3;
    }
  }

  function show(selected) {
    buttons.forEach((button, i) => {
      button.setAttribute("aria-expanded", button === selected);
      panels[i].hidden = button !== selected;
      if (!panels[i].hidden) reveal(panels[i].querySelector("[aria-current]"));
    });
  }

  function reset() {
    show(compact.matches ? null : buttons[0]);
  }

  reset();
  compact.addEventListener("change", reset);
  window.addEventListener("pageshow", event => {
    if (event.persisted && compact.matches) reset();
  });
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const close = compact.matches && button.getAttribute("aria-expanded") === "true";
      show(close ? null : button);
    });
  }

  document.querySelector("[data-open-list]")?.addEventListener("click", event => {
    event.preventDefault();
    show(buttons[0]);
    panels[0].querySelector("[aria-current]").focus({ preventScroll: true });
  });
  function closeMenu(event) {
    if (compact.matches && !index.contains(event.target)) show(null);
  }
  document.addEventListener("pointerdown", closeMenu);
  document.addEventListener("focusin", closeMenu);
  index.addEventListener("keydown", event => {
    if (event.key === "Escape" && compact.matches) {
      controls.querySelector('[aria-expanded="true"]')?.focus();
      show(null);
    }
  });

  const outline = document.getElementById("page-outline");
  if (!outline) return;
  const links = [...outline.querySelectorAll("a")];
  const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  outline.addEventListener("click", event => {
    if (compact.matches && event.target.closest("a")) show(null);
  });

  let current;
  let frame;
  function highlight() {
    frame = null;
    const offset = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 4;
    let i = headings.length - 1;
    while (i > 0 && headings[i].getBoundingClientRect().top > offset) i--;
    // 短页和文末的多个小节可能共享同一个滚动位置，优先标出点选的小节。
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      const target = links.findIndex(link => link.hash === location.hash);
      if (target >= i) i = target;
      else if (window.scrollY > 0) i = headings.length - 1;
    }
    const link = links[i];
    if (current === link) return;
    current?.removeAttribute("aria-current");
    current = link;
    current.setAttribute("aria-current", "location");
    if (!outline.hidden) reveal(current);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(highlight);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  window.addEventListener("resize", schedule);
  new ResizeObserver(schedule).observe(document.querySelector(".course-body"));
  highlight();

  for (const [i, heading] of headings.entries()) {
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "section-copy";
    copy.title = "复制本节链接";
    copy.setAttribute("aria-label", "复制本节链接：" + heading.textContent);
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(links[i].href);
        copy.title = "已复制";
        copy.classList.add("is-copied");
        setTimeout(() => {
          copy.classList.remove("is-copied");
          copy.title = "复制本节链接";
        }, 1600);
      } catch {
        window.prompt("复制本节链接", links[i].href);
      }
    });
    heading.append(copy);
  }
})();
