(() => {
  const purposes = {
    course: "课程与实验",
    research: "论文与科研",
    work: "工作与实习",
    cosplay: "Cosplay 与漫展",
    friends: "竞赛与友人",
    about: "关于本站",
  };

  for (const [section, text] of Object.entries(purposes)) {
    // 月下只出现在导航里，地图保持五个点位。
    const links = document.querySelectorAll(
      `:is(.map-marker, .md-tabs__link, .md-nav__link)[href="${section}/index.html"]`
    );
    for (const link of links) {
      const hint = document.createElement("span");
      hint.className = "section-purpose";
      hint.textContent = text;
      hint.setAttribute("aria-hidden", "true");
      link.setAttribute("aria-label", link.textContent.trim() + "：" + text);
      link.append(hint);
    }
  }

  const course = document.querySelector(".map-marker--course");
  const friends = document.querySelector(".map-marker--friends");
  const map = document.querySelector(".map-portals");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let animation;

  function syncPortals() {
    const night = document.body.dataset.mdColorScheme === "slate";
    // 不等淡出结束就取消旧入口的点击和键盘焦点。
    course.inert = night;
    friends.inert = !night;
  }

  syncPortals();
  new MutationObserver(() => {
    syncPortals();
    animation?.cancel();
    if (!reducedMotion.matches) {
      animation = map.animate(
        [{ opacity: 1 }, { opacity: 0.46 }, { opacity: 1 }],
        { duration: 420, easing: "ease-in-out" }
      );
    }
  }).observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
})();
