(() => {
  const room = document.querySelector(".oop-room");
  const map = [
    "墙墙黑板黑板黑板墙墙墙",
    "墙桶　　讲台　　　　墙",
    "墙　　　　　　　　　门",
    "窗　桌　桌　桌　桌　墙",
    "窗　椅　椅　椅　椅　墙",
    "墙　　　　　　　　　窗",
    "窗　桌　桌　桌　桌　墙",
    "窗　椅　椅　椅　椅　墙",
    "墙　　　　　　　　　门",
    "墙墙墙墙墙墙墙墙墙墙墙",
  ];
  const points = [[4, 4], [6, 1], [1, 6], [2, 1], [9, 2]];
  const moves = room.querySelectorAll("[data-go]");
  const act = room.querySelector("[data-act]");
  const pack = room.querySelector("[data-pack]");
  const status = room.querySelector('[role="status"]');
  let position, escaped, holding;
  const items = new Set();

  function show(message) {
    const rows = map.map(row => Array.from(row));
    points.forEach(([x, y], i) => {
      const active = position === i + 1;
      rows[y][x] = active ? "人" : "１２３４５"[i];
      moves[i].setAttribute("aria-pressed", String(active));
      moves[i].disabled = escaped;
    });
    room.querySelector("pre").textContent = rows.map(row => row.join("")).join("\n");
    act.disabled = pack.disabled = escaped;
    status.textContent = message;
  }

  function reset() {
    position = 1;
    escaped = false;
    holding = "";
    items.clear();
    show("你在 1 号位。选择点位移动，按 ACT 互动。");
  }

  function take(item, message) {
    if (items.has(item)) return show("没有其他东西了……");
    items.add(item);
    show(message + " 获得【" + item + "】。");
  }

  moves.forEach(button => button.addEventListener("click", () => {
    position = Number(button.dataset.go);
    show("已移动到 " + position + " 号位。");
  }));

  act.addEventListener("click", () => {
    switch (position) {
      case 1: return take("校园恐怖小说", "书桌堂里怎么有一本小说？");
      case 2: return show("黑板上的这是……血迹？？？");
      case 3: return show("窗外黑压压的。〈风〉呜～呜～呜～……");
      case 4: return take("教室门的钥匙", "这是……一把钥匙？");
      case 5:
        if (!items.has("教室门的钥匙")) return show("门怎么锁住啦？看来得找找钥匙了。");
        if (holding !== "教室门的钥匙") return show("先打开背包，把钥匙拿在手上吧。");
        escaped = true;
        show("〈门〉咔哒——你离开教室，走进了二楼走廊。");
    }
  });

  pack.addEventListener("click", () => {
    if (!items.size) return show("背包是空的。");
    show("选择要拿在手上的物品：");
    for (const item of items) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = item;
      button.addEventListener("click", () => {
        holding = item;
        show("现在手中持有【" + item + "】。");
        act.focus({preventScroll: true});
      });
      status.append(button);
    }
  });

  room.querySelector("[data-reset]").addEventListener("click", reset);
  reset();
  room.hidden = false;
})();
