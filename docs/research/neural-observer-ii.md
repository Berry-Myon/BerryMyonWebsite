---
hide:
  - toc
---

# Neural Observer II

## 基本记录

| 项目 | 记录 |
| --- | --- |
| 组会题目 | Neural Observer for Uncertain Systems in WaterLily |
| 时间 | 2026-01-19 |
| 关键词 | WaterLily, fluid disturbance, neural observer, data-driven control |

## Summary

实验比较了不同初始点和终点下的四类控制方法：

| 方法 | 训练时间 | 仿真结果 | 外界扰动估计 | 内部扰动干扰 |
| --- | --- | --- | --- | --- |
| Basic | / | 收敛，有稳态误差 | / | / |
| Linear Observer | / | 数值计算不稳定 | 数值计算不稳定 | / |
| Neural Observer | 较短 | 收敛 | 跟踪性能好 | 影响较小 |
| Data-Driven | 较长 | 发散 | 跟踪性能较差 | / |

实验涵盖 LTI 的 X-29、非线性的 Quad-UAV，以及带时变扰动的 WaterLily。

## Problem Statement

考虑二维平面内的物体，控制输入为任意方向力：

\[
u(t)=F(t)=[F_x(t),F_y(t)]^\top.
\]

WaterLily 流体扰动记作 \(f_a\)，取物体质量 \(m=1\)。观测器用于估计物体状态和外界扰动力。

## Environment

仿真环境为 \(384\times192\) 的 2D 平面。在 \((144,96)\) 位置放置直径 \(D_1=8\) 的固定扰流圆柱。可控制智能体定义为直径 \(D_2=4\) 的圆柱，初始位置 \((256,96)\)，目标位置 \((200,130)\)。

控制方法采用 PID，仿真步长限制为：

\[
\Delta t\le 0.001\ \mathrm{s}.
\]

总时长为 \(t=100\) s。Neural Observer 中取 \(\epsilon=0.01\)，预训练 epoch 为 25000，Tuning 阶段 epoch 为 10000，学习率 \(lr=0.01\)。

<figure class="course-figure" markdown="1">
![WaterLily 圆柱智能体仿真](../assets/research/neural-observer-ii-waterlily.gif)
<figcaption>WaterLily 中的圆柱智能体、固定扰流圆柱与目标点。</figcaption>
</figure>

## 多周期同步

智能体仿真周期为 \(T=0.001\) s，流体仿真周期可变。实际步长取两者最小值。

若流体仿真周期较大，更新流体后会做多步智能体仿真，直到两者同步，再进行下一次流体更新。若流体仿真周期较小，则以流体仿真周期为步长，同步更新流体和智能体。

```text
流体更新 → 智能体多步仿真 → 状态保持 → 下一次流体更新
```
