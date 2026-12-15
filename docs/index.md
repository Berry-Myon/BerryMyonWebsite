---
hide:
  - toc
  - footer
---

<section class="home-hero" aria-label="网站首页">
  <header class="map-heading">
    <h1>Berry-Myon的半妖阁</h1>
    <p class="map-mode map-mode--day" aria-label="日出白玉长阶 识旧物听人里书声">
      <strong>
        <span class="poem-column">日出<span class="poem-tone poem-tone--green">白玉</span>长阶</span>
        <span class="poem-column poem-column--indent">识<span class="poem-tone poem-tone--blue">旧物</span>听人里<span class="poem-tone poem-tone--blue">书声</span></span>
      </strong>
    </p>
    <p class="map-mode map-mode--night" aria-label="月满竹火幽径 入清梦赏樱花庭院">
      <strong>
        <span class="poem-column">月满<span class="poem-tone poem-tone--green">竹</span><span class="poem-tone poem-tone--red">火</span>幽径</span>
        <span class="poem-column poem-column--indent">入清梦赏<span class="poem-tone poem-tone--pink">樱花</span>庭院</span>
      </strong>
    </p>
  </header>

  <div class="map-shell">
    <div class="gensokyo-map" aria-label="半妖阁地图">
      <svg class="map-connections" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <line class="to-cosplay to-research" x1="40%" y1="20%" x2="46%" y2="40%"></line>
        <line class="to-research to-course" x1="46%" y1="40%" x2="34%" y2="67%"></line>
        <line class="to-course to-work" x1="34%" y1="67%" x2="14%" y2="53%"></line>
        <line class="to-research to-friends" x1="46%" y1="40%" x2="73%" y2="77%"></line>
        <line class="to-course to-friends" x1="34%" y1="67%" x2="73%" y2="77%"></line>
      </svg>

      <nav class="map-portals" aria-label="栏目入口">
        <div class="map-location map-location--cosplay" style="--map-x: 40%; --map-y: 20%">
          <span class="map-point" aria-hidden="true"></span>
          <a class="map-marker map-marker--cosplay" href="cosplay/index.html">
            <span class="map-marker__name">西行樱庭</span>
          </a>
        </div>

        <div class="map-location map-location--research" style="--map-x: 46%; --map-y: 40%">
          <span class="map-point" aria-hidden="true"></span>
          <a class="map-marker map-marker--research" href="research/index.html">
            <span class="map-marker__name">白玉楼</span>
          </a>
        </div>

        <div class="map-location map-location--work" style="--map-x: 14%; --map-y: 53%">
          <span class="map-point" aria-hidden="true"></span>
          <a class="map-marker map-marker--work" href="work/index.html">
            <span class="map-marker__name">香霖堂</span>
          </a>
        </div>

        <div class="map-location map-location--course" style="--map-x: 34%; --map-y: 67%">
          <span class="map-point" aria-hidden="true"></span>
          <a class="map-marker map-marker--course" href="course/index.html">
            <span class="map-marker__name">寺子屋</span>
          </a>
        </div>

        <div class="map-location map-location--friends" style="--map-x: 73%; --map-y: 77%">
          <span class="map-point" aria-hidden="true"></span>
          <a class="map-marker map-marker--friends" href="friends/index.html">
            <span class="map-marker__name">竹林隐居</span>
          </a>
        </div>
      </nav>
    </div>
  </div>
</section>
<script src="javascripts/home.js" defer></script>
