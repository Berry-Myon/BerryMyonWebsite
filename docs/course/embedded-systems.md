---
forced_scheme: default
forced_primary: white
forced_accent: pink
hide:
  - toc
---

# 嵌入式系统

<div class="course-layout" markdown="1">
<article class="course-main course-article" markdown="1">

## 模拟烤箱数字按键系统

用矩阵键盘设定烤箱温度，数码管显示当前设定值。S0～S3 对应四档预设温度，S4、S5 在 20～250 ℃ 之间微调。

<figure class="course-figure" markdown="1">
![矩阵按键示意图](../assets/course/embedded-oven/embedded-oven-01.png)
<figcaption>矩阵按键示意图。</figcaption>
</figure>

矩阵键盘的八根线都接在 P1 口。先向 P1 写入 `0x0F`，读低四位确定列号，再写入 `0xF0`，读高四位确定行号。例如两次读数分别为 `0x0B` 和 `0xB0`，列号为 1，行偏移为 4，按下的是 S5。

动态数码管一次只能输出一位数字编码。程序依次显示各位数字，时间间隔足够短时，人眼看到的是多位同时显示。

接线记录：

| 接口 | 连接 |
| --- | --- |
| P00~P07 | 动态数码管 A~Dp |
| P23、P24、P25 | 动态数码管 A、B、C |
| P10~P17 | 矩阵按键 L4~H1 |

使用方式：

| 按键 | 功能 |
| --- | --- |
| 电源 | 开机，再次按下关机 |
| RSTK1 | 重启程序 |
| S0、S1、S2、S3 | 设置温度为 20、100、180、250 |
| S4、S5 | 升高或降低 1 个单位，长按连续变化 |

调试时遇到的问题：

| 问题 | 处理 |
| --- | --- |
| 数码管闪烁 | 将较长 `delay` 拆成小间隔，每个小间隔后刷新显示 |
| 温度增减越界 | 修正边界条件，处理十进制进位和借位 |
| 短按和长按误判 | 松开时把记忆键重置为 S6，再次按下同一键时从短按开始计时 |

矩阵键盘先测列再测行：

```c
GPIO_KEY=0X0F;
switch(GPIO_KEY)
{
    case(0X07): KeyValue=0;break;
    case(0X0b): KeyValue=1;break;
    case(0X0d): KeyValue=2;break;
    case(0X0e): KeyValue=3;break;
}
GPIO_KEY=0XF0;
switch(GPIO_KEY)
{
    case(0X70): KeyValue=KeyValue;break;
    case(0Xb0): KeyValue=KeyValue+4;break;
    case(0Xd0): KeyValue=KeyValue+8;break;
    case(0Xe0): KeyValue=KeyValue+12;break;
}
```

## 温控电机旋转系统

实验使用 STM32 单片机、动态数码管、独立按键、步进电机和 DS18B20 温度传感器。

步进电机每一瞬间只有一个线圈导通。每送一个励磁信号，电机旋转一定角度。励磁顺序反向时，电机反转。

DS18B20 在 12 位分辨率下，最低有效位对应 0.0625 ℃。把高、低两个字节合并成有符号的 16 位补码，再乘以 0.0625。例如 `0x0191` 对应 25.0625 ℃，`0xFF5E` 对应 −10.125 ℃。

接线记录：

| 接口 | 连接 |
| --- | --- |
| P00~P07 | 动态数码管 A~Dp |
| P34、P35、P36 | 动态数码管 A、B、C |
| P10~P13 | 步进电机 A~D |
| P17 | LED 灯 D3 |
| P20~P27 | K1~K8 |
| P37 | 温度传感器 J14 |

用 K4 控制电机开关，设定温度范围为 15～50 ℃。令 \(\Delta T\) 为实测温度减去设定温度，开关断开时电机停转，接通后按温差切换转向和速度。

| 温差（℃） | 电机状态 |
| --- | --- |
| \(\Delta T>10\) | 逆时针高速 |
| \(0<\Delta T\le 10\) | 逆时针低速 |
| \(-10\le\Delta T\le 0\) | 顺时针低速 |
| \(\Delta T<-10\) | 顺时针高速 |

`DS18B20_Get_Temp()` 的返回值以 0.1 ℃ 为单位。设定温度乘 10 后再比较，温差 10 ℃ 对应程序中的 100。

```c
temp=DS18B20_Get_Temp();
temper=temp*10;
DigDisplay(temp);
if(ifis_opened){
    if(temper/10 > get_num()*10 + 100) motoz_fast();
    else if(temper/10 > get_num()*10) motoz();
    else if(temper/10 < get_num()*10 - 100) motof_fast();
    else motof();
}
else GPIO_Write(GPIOA,0xffff);
```

调试时遇到的问题：

- 每次显示前都重新读取温度，会造成显示滞留或闪烁。
- 接线后 K3 一直处于按下状态，电机开关改用 K4。
- 电机高速旋转时函数占用时间较长，数码管刷新变慢并变暗。高速旋转代码中加入显示函数后恢复正常。

## 定时与中断

8051 的晶振频率为 12 MHz，每个机器周期占 12 个时钟周期。定时器 0 工作在方式 1，每隔 1 μs 加 1，计满 65536 后溢出。

```c
void Timer01(void)
{
    EA = 1;
    TMOD = 0x01;
    TH0 = 0x3C;
    TL0 = 0xB0;
    ET0 = 1;
    TR0 = 1;
}
```

定时 50 ms 需要计数 50000 次，初值为 \(65536-50000=15536\)，即 `0x3CB0`。每次进入中断都要重装初值，累计 20 次中断后秒数加 1，再依次处理分、时、日、月、年的进位。

<div class="course-gallery" markdown="1">
<figure class="course-figure" markdown="1">
![定时器代码截图](../assets/course/embedded-timer/embedded-timer-01.png)
<figcaption>定时与中断实验中的代码截图。</figcaption>
</figure>
<figure class="course-figure" markdown="1">
![定时器内存窗口截图](../assets/course/embedded-timer/embedded-timer-02.png)
<figcaption>实验中的内存窗口记录。</figcaption>
</figure>
</div>

### 正常计时

初始时间设为 2022 年 6 月 18 日 07:59:59。内存窗口按十六进制显示时、分、秒。例如 `08:00:32` 中的 `32` 是十进制的 50，从 07:59:59 到 08:00:50 共经过 51 秒。

| 内存读数（十六进制） | 时刻（十进制） | 走时 / s | 实测用时 / s |
| --- | --- | ---: | ---: |
| `08:00:32` | 08:00:50 | 51 | 51.39848142 |
| `08:02:0B` | 08:02:11 | 132 | 132.75105842 |
| `08:03:3A` | 08:03:58 | 239 | 239.08594292 |

### 1000 倍速计时

将初值改为 `0xFFCE`，每 50 μs 溢出一次。累计 20 次中断只需 1 ms，时钟走过 1 秒。

```c
TH0 = 0xFF;
TL0 = 0xCE;
```

| 内存读数（十六进制） | 时刻（十进制） | 走时 / s | 理论用时 / s | 实测用时 / s |
| --- | --- | ---: | ---: | ---: |
| `09:14:07` | 09:20:07 | 4808 | 4.808 | 4.95255317 |
| `0B:19:14` | 11:25:20 | 12321 | 12.321 | 12.69145292 |

第二次读数距 08:00:00 已过 205 分 20 秒。从初始时刻算起，走时为 \(205\times60+20+1=12321\) 秒。两次实测用时均比理论值长约 3%。

</article>

<aside class="course-index" aria-label="寺子屋索引">
  <p class="course-index__title">文章列表</p>
  <a class="course-index__home" href="index.html">总览</a>
  <div class="course-index__group"><p>基础数理</p><a href="numerical-methods.html">计算方法</a><a href="oop.html">OOP</a><a class="is-active" href="embedded-systems.html">嵌入式系统</a></div>
  <div class="course-index__group"><p>外语</p><a href="english-lexicology.html">英语词汇学</a><a href="japanese.html">日语</a></div>
  <div class="course-index__group"><p>专业课及其实践</p><a href="robotic-arm.html">机器人学：机械臂</a><a href="mobile-robot.html">机器人学：移动机器人</a><a href="pallet-robot.html">托盘机器人</a><a href="aerial-robot.html">空中机器人</a><a href="cv.html">CV</a><a href="nlp.html">NLP</a><a href="optimization-control.html">最优化控制</a><a href="thesis-sailboat.html">本科毕业设计</a></div>
  <div class="course-index__group"><p>团队竞赛</p><a href="team.html">团队竞赛</a></div>
</aside>
</div>
