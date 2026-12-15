---
forced_scheme: default
forced_primary: white
forced_accent: pink
hide:
  - toc
---

# OOP

<div class="course-layout" markdown="1">
<article class="course-main course-article" markdown="1">

## 周练

### 中缀表达式求值

表达式求值读取中缀表达式，将数字保留为非负整数，将运算符映射成负数，再用栈转成后缀表达式。计算阶段再次使用栈弹出左右操作数，支持 `+`、`-`、`*`、`/`、`%` 和括号。

```cpp
case '+': infix.push_back(-1); break;
case '-': infix.push_back(-2); break;
case '*': infix.push_back(-3); break;
case '/': infix.push_back(-4); break;
case '%': infix.push_back(-5); break;
case '(': infix.push_back(-6); break;
case ')': infix.push_back(-7); break;
```

以 `18 / (3 + 3) - 1` 为例，后缀表达式为 `18 3 3 + / 1 -`。遇到减法、除法或取余时，先弹出右操作数，再弹出左操作数。

| 读入 | 操作数栈（栈底 → 栈顶） |
| --- | --- |
| `18 3 3` | 18，3，3 |
| `+` | 18，6 |
| `/` | 3 |
| `1 -` | 2 |

### 成绩表整理

读取逗号分隔的学生、课程和成绩记录，按编号和课程名排序，输出课程成绩表与平均分。

## 引用计数字符串

引用计数字符串由 `String`、`StringRep`、`UCObject`、`UCPointer<T>` 四类组成。

```cpp
class String
{
public:
    String(const char *s) : m_rep(0){
        m_rep = new StringRep(s);
    }
    ~String() {}
    String(const String &s) : m_rep(s.m_rep) {}
    String &operator=(const String &s){
        m_rep = s.m_rep;
        return *this;
    }
    int operator==(const String &s) const{
        return m_rep->equal(*s.m_rep);
    }
    String operator+(const String &s) const{
        return String(m_rep->plus(*s.m_rep));
    }
private:
    UCPointer<StringRep> m_rep;
};
```

`UCPointer<T>` 在构造、拷贝、赋值和析构时维护计数：

```cpp
void increment(){
    if(m_pObj) m_pObj->incr();
}
void decrement(){
    if(m_pObj) m_pObj->decr();
}
UCPointer &operator=(const UCPointer<T> &p){
    if(m_pObj != p.m_pObj){
        decrement();
        m_pObj = p.m_pObj;
        increment();
    }
    return *this;
}
```

### 拷贝与赋值

```cpp
String s1("Hello");
String s2 = s1;
String s3("bye");
s1 = s3;
String s4("bye");
```

| 操作 | 第一份 `"Hello"` | 第一份 `"bye"` | 第二份 `"bye"` |
| --- | --- | --- | --- |
| 拷贝构造 `s2` | s1、s2（2） | — | — |
| 构造 `s3` | s1、s2（2） | s3（1） | — |
| 赋值 `s1 = s3` | s2（1） | s1、s3（2） | — |
| 构造 `s4` | s2（1） | s1、s3（2） | s4（1） |

`s1 = s3` 先让原来的 `"Hello"` 少一个引用，再给 `s3` 指向的对象增加一个引用。`s4` 单独分配了存储空间，`s1 == s4` 仍然成立，因为 `operator==` 比较的是字符串内容。

使用 g++ 编译后的测试输出：

```text
create		PASS 1 1
create copy	PASS 1 2
length		PASS 1 3
assigment dec	PASS 1 4
assigment ins	PASS 1 5
assigment iso	PASS 1 6
assigment iso2	PASS 1 7
operator ==	PASS 1 8
operator+ 1	PASS 1 9
operator+ 2	PASS 1 10
10
```

## MUD 文字冒险项目

### 二楼教室 · 试玩

教室里空无一人。课桌里有一本校园恐怖小说，黑板上留着血迹，走到 5 号位才发现门上了锁。

<style>
.oop-room pre { padding: 1em; font: 1rem/1.45 "SimSun", monospace; background: var(--md-code-bg-color); }
.oop-room button { margin: 0 .3em .5em 0; padding: .5em .8em; border: 1px solid var(--course-blue); border-radius: .4em; }
.oop-room button:is(:hover, :focus-visible, [aria-pressed="true"]) { background: #246297; color: white; }
.oop-room [role="status"] { min-height: 3.7em; }
</style>
<div class="oop-room" hidden>
  <pre aria-label="二楼教室地图"></pre>
  <div role="group" aria-label="选择移动点位">
    <button type="button" data-go="1">1 课桌</button>
    <button type="button" data-go="2">2 黑板</button>
    <button type="button" data-go="3">3 窗边</button>
    <button type="button" data-go="4">4 桶旁</button>
    <button type="button" data-go="5">5 前门</button>
  </div>
  <div>
    <button type="button" data-act>ACT 互动</button>
    <button type="button" data-pack>BACKPACK 背包</button>
    <button type="button" data-reset>重来</button>
  </div>
  <p role="status" aria-live="polite"></p>
</div>
<script src="../javascripts/oop-room.js" defer></script>

### 场景和点位

`scene` 用 `block` 存放地图，`x_loc`、`y_loc` 存放交互点坐标。显示地图时逐行扫描，先画玩家，再画点位编号，其他位置照原样输出墙壁、桌椅和窗户。

```cpp
int loc(int x, int y) {
    for (int i = 1; i <= n_loc; i++) {
        if (x == x_loc[i] && y == y_loc[i]) return i;
    }
    return 0;
}
```

`GO 4` 直接移到桶旁的 (2, 1)，`GO 5` 移到门口的 (9, 2)。切换场景时，`player` 同时更新场景号、坐标和点位号。

```cpp
void set_scene(int scene, int loc = 1) {
    scene_index = scene;
    move(S[scene].xloc(loc), S[scene].yloc(loc));
    pos_index = loc;
}
```

### 背包与交互

在 4 号位执行 `ACT` 后，`itemget[1]` 记下钥匙已经拾取，`give(1, 1)` 把一把钥匙放入背包。此时到门边执行 `ACT`，门仍然打不开。打开 `BACKPACK`，选择编号 1，`holding` 才会变为 1。

```cpp
if (have_amount(1) > 0) {
    if (holding != 1) {
        printf("【你】:先打开背包，把钥匙拿在手上吧\n");
    } else {
        printf("【你】:没错，钥匙正好可以插进去\n");
        printf("<门>:咔哒---\n");
        set_scene(2);
    }
}
```

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
![MUD 文字冒险终端截图一](../assets/course/oop/oop-02.png)
<figcaption>终端截图：场景选项和命令输入。</figcaption>
</figure>
<figure class="course-figure" markdown="1">
![MUD 文字冒险终端截图二](../assets/course/oop/oop-03.png)
<figcaption>终端截图：剧情推进和调试命令。</figcaption>
</figure>
</div>

### 教学楼的线索

| 楼层 | 场景与线索 |
| --- | --- |
| 四楼 | 花盆里的手电筒能照亮停电的一楼。语文办公室有剧情线索，数学办公室有道具和密码，主任办公室通往密室。 |
| 三楼 | 走廊里的习题册答案与密码有关。 |
| 二楼 | 从教室进入走廊，在厕所处理道具。 |
| 一楼 | 美术教室设有陷阱，收发室需要密码，音乐教室里可以演奏乐器。 |

找齐一对白色高跟鞋，其中一只需要先处理。物归原主后，一楼恢复供电。在音乐教室演奏乐器可以取得大门钥匙，开门便直接进入普通结局。

进入密室会扣除 50 点理智值。密室内只能用 `GO DOWN`、`GO RIGHT` 等指令逐格移动。广播用 `SPEAK`，调试时可以用 `JUMP` 切换场景、`GIVE` 发放道具。

### 结局

| 结局 | 达成条件 |
| --- | --- |
| 昏迷不醒 | 任意时刻理智值低于 0 或等于 0 |
| 逃出生天 | 获得大门钥匙，恢复一楼电力，从大门逃脱 |
| 真相永存 | 理智值高于 50 时进入密室并触发最后剧情 |

</article>

<aside class="course-index" aria-label="寺子屋索引">
  <p class="course-index__title">文章列表</p>
  <a class="course-index__home" href="index.html">总览</a>
  <div class="course-index__group"><p>基础数理</p><a href="numerical-methods.html">计算方法</a><a class="is-active" href="oop.html">OOP</a><a href="embedded-systems.html">嵌入式系统</a></div>
  <div class="course-index__group"><p>外语</p><a href="english-lexicology.html">英语词汇学</a><a href="japanese.html">日语</a></div>
  <div class="course-index__group"><p>专业课及其实践</p><a href="robotic-arm.html">机器人学：机械臂</a><a href="mobile-robot.html">机器人学：移动机器人</a><a href="pallet-robot.html">托盘机器人</a><a href="aerial-robot.html">空中机器人</a><a href="cv.html">CV</a><a href="nlp.html">NLP</a><a href="optimization-control.html">最优化控制</a><a href="thesis-sailboat.html">本科毕业设计</a></div>
  <div class="course-index__group"><p>团队竞赛</p><a href="team.html">团队竞赛</a></div>
</aside>
</div>
