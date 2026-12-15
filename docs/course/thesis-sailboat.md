---
forced_scheme: default
forced_primary: white
forced_accent: pink
hide:
  - toc
---

# 本科毕业设计

<div class="course-layout" markdown="1">
<article class="course-main course-article" markdown="1">

## 基于强化学习的无人帆船运动控制

帆船从 \((70,15)\) 出发，驶向目标点 \((45,25)\)，风向固定为 \(-\pi/2\)。起航时，船离目标较远，航向偏差也大，线性反馈给出的航速和转速很快同时达到上限。怎样让帆船在急转弯前先减速？在相同的起点和终点之间，不同的控制策略又会走出怎样的航线？

## 无人帆船模型

船体采用 V 字形窄船体的单体船结构。忽略升沉和俯仰，保留纵荡、横荡、横摇和偏航四个自由度。船帆、龙骨和船舵按刚性水翼处理，假定流体在同一水翼上的速度和方向一致。

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
[![船体、桅杆、船帆、船舵与龙骨](../assets/course/thesis-sailboat/model.jpg)](../assets/course/thesis-sailboat/model.jpg)
<figcaption>船体、桅杆、船帆、船舵与龙骨</figcaption>
</figure>
<figure class="course-figure" markdown="1">
[![帆船 B、目标点 D 与航向偏差](../assets/course/thesis-sailboat/coordinates.jpg)](../assets/course/thesis-sailboat/coordinates.jpg)
<figcaption>帆船 B、目标点 D 与航向偏差</figcaption>
</figure>
</div>

设船的位置为 \((x,y)\)，目标为 \((x_d,y_d)\)，航向为 \(\theta\)。用相对位置计算目标距离 \(\rho\)、目标方位角 \(\beta\) 和航向偏差 \(\Delta\theta\)：

\[
\begin{aligned}
\Delta x&=x_d-x,\qquad \Delta y=y_d-y,\\
\rho&=\sqrt{\Delta x^2+\Delta y^2},\\
\beta&=\operatorname{atan2}(\Delta y,\Delta x),\\
\Delta\theta&=\operatorname{wrap}_{[-\pi,\pi]}(\beta-\theta).
\end{aligned}
\]

## 反馈控制

### 距离与航向反馈

线速度 \(v\) 随目标距离减小，角速度 \(\omega\) 由航向偏差和目标方位角共同决定：

\[
\begin{aligned}
v &= k_\rho\rho,\\
\omega &= k_\alpha\Delta\theta+k_\beta\beta.
\end{aligned}
\]

取 \(k_\rho=0.05\)，\(k_\alpha=0.3\)，\(k_\beta=0.02\)，反馈控制的采样频率为 10 Hz。

| 运动量 | 上限 | 变化率上限 |
| --- | ---: | ---: |
| 线速度 | 0.3 m/s | 0.08 m/s² |
| 角速度 | 4.5°/s | 1.2°/s² |

起点到目标点的距离为 \(\sqrt{725}\approx26.93\) m，初始速度指令约为 1.35 m/s，超过了 0.3 m/s 的上限。此时一边加速一边转弯，帆船会沿着一段较大的圆弧驶向目标。

### 按曲率减速

将曲率 \(\kappa\) 引入速度控制。取 \(k_1=0.5,\ k_2=0.8\)，令 \(\delta=\arctan(-k_1\beta)\)，有

\[
\begin{aligned}
\kappa&=\frac{1}{\rho}\left[k_2(\Delta\theta-\delta)
+\left(1+\frac{k_1}{1+(k_1\beta)^2}\right)\sin\Delta\theta\right],\\
v&=\frac{v_{\mathrm{lim}}}{1+5\kappa^2},\qquad \omega=v\kappa.
\end{aligned}
\]

航线接近直线时，船速接近上限。进入急弯后，曲率增大，船速随之下降。取船长 \(a=1.5\) m、船宽 \(b=0.8\) m，按平动与转动动能构造累计损失指标：

\[
J=\sum_t\left(v_t^2+\frac{a^2+b^2}{12}\omega_t^2\right).
\]

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
[![线性反馈与曲率反馈的航线](../assets/course/thesis-sailboat/feedback-paths.png)](../assets/course/thesis-sailboat/feedback-paths.png)
<figcaption>线性反馈与曲率反馈的航线</figcaption>
</figure>
<figure class="course-figure" markdown="1">
[![两种反馈控制的累计损失](../assets/course/thesis-sailboat/feedback-cost.png)](../assets/course/thesis-sailboat/feedback-cost.png)
<figcaption>两种反馈控制的累计损失</figcaption>
</figure>
</div>

加入曲率反馈后，帆船避开了高速急转，航程也有所增加。这次仿真中，累计损失比线性反馈高约 30%。

### ROS 与 Gazebo 仿真

在 Virtual RobotX（VRX）中，船体 `base_link` 通过桅杆 `mast_link` 连接船帆 `sail_link`，通过舵架 `rudder_holder_link` 连接船舵 `rudder_link`。在 Gazebo 中加载船体模型，使用改进后的反馈控制律完成定点航行。

<figure class="course-figure" markdown="1">
[![VRX 无人帆船模型与定点航行仿真](../assets/course/thesis-sailboat/vrx.jpg)](../assets/course/thesis-sailboat/vrx.jpg)
<figcaption>VRX 无人帆船模型与定点航行仿真</figcaption>
</figure>

## 强化学习控制

### 状态与动作

在 Gymnasium 中，观测量取目标点相对帆船的位置 \(s_t=(\Delta x_t,\Delta y_t)^\top\)，动作取线速度和角速度 \(a_t=(v_t,\omega_t)^\top\)。比较 A2C、PPO-Clip 和 SAC 时使用同一组物理量上限。

训练环境接收两个分量均在 \([-3,3]\) 内的动作 \(z\)。用标准正态分布的累积分布函数 \(\Phi\) 将动作映射到速度范围：

\[
v_t=0.3\,\Phi(z_1),\qquad
\omega_t=\omega_{\mathrm{lim}}[2\Phi(z_2)-1].
\]

例如 \(z=(0,0)\) 对应速度 0.15 m/s、角速度 0。给定采样间隔 \(\Delta t\)，按当前航向更新位置，再更新航向：

```python
self.place[0] += self.velocity[0] * math.cos(self.orientation[2]) * self.time
self.place[1] += self.velocity[0] * math.sin(self.orientation[2]) * self.time
self.orientation[2] += self.velocity[1] * self.time
self.state = self.goal - self.place
```

### 距离与速度奖励

以目标点为圆心、2 m 为半径划定到达区域。设计距离奖励时，区域外取 \(-d_t\)，其中 \(d_t=\|s_t\|_2\)，区域内取 1000。训练时以 `distance_to_goal < 2` 结束回合，实际每步奖励按下式计算：

\[
\begin{aligned}
r_t={}&-d_t-10(v_t-v_{t-1})^2-25(\omega_t-\omega_{t-1})^2\\
&-v_t^2-\omega_t^2-1.
\end{aligned}
\]

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
[![到目标点的距离与到达半径](../assets/course/thesis-sailboat/reward-position.jpg)](../assets/course/thesis-sailboat/reward-position.jpg)
<figcaption>到目标点的距离与到达半径</figcaption>
</figure>
<figure class="course-figure" markdown="1">
[![相邻采样时刻的速度与角速度变化](../assets/course/thesis-sailboat/reward-velocity.jpg)](../assets/course/thesis-sailboat/reward-velocity.jpg)
<figcaption>相邻采样时刻的速度与角速度变化</figcaption>
</figure>
</div>

速度变化项限制突然加速和急转，每步固定扣 1 分，停在原地也会持续损失奖励。计算相邻两步的差值时要单独保存上一时刻的速度。若直接赋值 `self.pre_velocity = self.velocity`，下次原地更新数组时，两者会同时改变。可以在更新前用 `self.velocity.copy()` 保存快照。

## A2C、PPO 与 SAC 的对比

最大训练步数从 500 增至 2000，每次增加 100，每档重复 25 次。成功率取进入目标圆的次数占比。

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
[![不同训练步数下的到达成功率](../assets/course/thesis-sailboat/success-rate.png)](../assets/course/thesis-sailboat/success-rate.png)
<figcaption>不同训练步数下的到达成功率</figcaption>
</figure>
<figure class="course-figure" markdown="1">
[![不同训练步数下的平均运行时长](../assets/course/thesis-sailboat/runtime.png)](../assets/course/thesis-sailboat/runtime.png)
<figcaption>不同训练步数下的平均运行时长</figcaption>
</figure>
</div>

最大训练步数取 1000 时，A2C 平均用时 1.90 s，PPO 为 2.72 s，SAC 为 16.21 s。下图中的三条航线都进入了目标圆。

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
[![三种策略的航线与目标圆](../assets/course/thesis-sailboat/rl-paths.png)](../assets/course/thesis-sailboat/rl-paths.png)
<figcaption>三种策略的航线与目标圆</figcaption>
</figure>
<figure class="course-figure" markdown="1">
[![沿各条航线累加的损失](../assets/course/thesis-sailboat/rl-cost.png)](../assets/course/thesis-sailboat/rl-cost.png)
<figcaption>沿各条航线累加的损失</figcaption>
</figure>
</div>

按图中各条轨迹逐步累加 \(J\)，并计算最后一个位置到目标点的距离：

| 策略 | 航行步数 | 终点距离 / m | 累计损失 \(J\) |
| --- | ---: | ---: | ---: |
| A2C | 106 | 1.768 | 9.468 |
| PPO | 191 | 1.947 | 5.547 |
| SAC | 166 | 1.968 | 5.943 |

A2C 用 106 步就进入目标圆，累计损失却最高。PPO 航行了 191 步，累计损失最低。SAC 的成功率整体略高，训练用时约为 PPO 的 6 倍。

### 缩短 PPO 的采样间隔

保持起点、目标点和 1000 步训练预算不变，将位置和航向更新中的 \(\Delta t\) 从 1 s 缩短为 0.8 s。同样以 0.3 m/s 直航一步，位移由 0.30 m 缩短到 0.24 m。缩短采样间隔后，转弯处的航线更平滑，累计损失也有所下降。

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
[![改变采样间隔前后的 PPO 航线](../assets/course/thesis-sailboat/ppo-paths.png)](../assets/course/thesis-sailboat/ppo-paths.png)
<figcaption>改变采样间隔前后的 PPO 航线</figcaption>
</figure>
<figure class="course-figure" markdown="1">
[![改变采样间隔前后的 PPO 累计损失](../assets/course/thesis-sailboat/ppo-cost.png)](../assets/course/thesis-sailboat/ppo-cost.png)
<figcaption>改变采样间隔前后的 PPO 累计损失</figcaption>
</figure>
</div>

</article>

<aside class="course-index" aria-label="寺子屋索引">
  <p class="course-index__title">文章列表</p>
  <a class="course-index__home" href="index.html">总览</a>
  <div class="course-index__group"><p>基础数理</p><a href="numerical-methods.html">计算方法</a><a href="oop.html">OOP</a><a href="embedded-systems.html">嵌入式系统</a></div>
  <div class="course-index__group"><p>外语</p><a href="english-lexicology.html">英语词汇学</a><a href="japanese.html">日语</a></div>
  <div class="course-index__group"><p>专业课及其实践</p><a href="robotic-arm.html">机器人学：机械臂</a><a href="mobile-robot.html">机器人学：移动机器人</a><a href="pallet-robot.html">托盘机器人</a><a href="aerial-robot.html">空中机器人</a><a href="cv.html">CV</a><a href="nlp.html">NLP</a><a href="optimization-control.html">最优化控制</a><a class="is-active" href="thesis-sailboat.html">本科毕业设计</a></div>
  <div class="course-index__group"><p>团队竞赛</p><a href="team.html">团队竞赛</a></div>
</aside>
</div>
