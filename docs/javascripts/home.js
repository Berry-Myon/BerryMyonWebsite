(() => {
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
