---
title: "文字与特效"
---

# 文字与特效

一个强有力的特效能让产品更容易被理解。它可以展示一次变更之后留下了什么，揭示一个有用的细节，或让某种关系变得可见。从一个真实的控件、主体或结果出发，落在一个不同的可用状态上。在挑选技法之前，先把两张画面都描述清楚。如果你想到了一个壮观的转场，却还叫不出其中任何一个状态的名字，就把它留给另一个项目。

[图形叙事](/studio/motion-design) · [阅读位置](/studio/type-and-vfx#one-place-to-read) · [行内的一幅小图](/studio/type-and-vfx#let-a-small-picture-take-over) · [深度](/studio/type-and-vfx#introduce-depth-around-the-line) · [声音](/studio/type-and-vfx#let-a-sound-move-one-part) · [净空](/studio/type-and-vfx#protect-a-line-while-something-crosses-it) · [几何](/studio/type-and-vfx#specialist-geometry) · [最终检查](/studio/type-and-vfx#sign-off-on-movement)

## 决定视线的去处

取离场动作最后一个清晰的帧，和下一个动作第一个可读的帧。在两者上都标出观众追随的那个细节。在它们之间画一条线。目的地可以是完全相同的点。用第二个参照点保持方位感，比如一个选区的端点，和它内部的一个峰值。在 3D 中，让这些参照点透过两台摄影机做投影。检查快门中心与最倾斜的视角。

- **近距离匹配**。保持位置不变，做一次果断的尺度或材质变更，让进入的细节接续这个运动。一次可见的纹理变化就足以说明这次操作。
- **长途旅行**。用一个真实的边缘或指针领路，在画面中不重要的部分加速，然后减速落进一个清晰的答案。让观众看见接近的过程与结果。与其牺牲两者之一，不如先压缩移动时间。
- **隐蔽的接缝**。让一个前景物体或真实的面板边缘穿过两个镜头。让它的前缘连续投影。隐藏层只交换一次。让运动中的高光与阴影始终附着在正确的表面上。
- **即时剪辑**。如果两个帧已经吻合，比较一下在录到的起音处直接硬切的做法。试着再提前一帧。一次全屏闪光可能毁掉参照点。

对于发布影片，先设计最强的几次变换。每一次都应产出下一个镜头需要的东西。让更小的转场与利落、安静的剪辑点在它们之间变换节奏。对于演示走查（walkthrough），把最多的时间给真实的交互及其结果。影片的其余部分需要在距离、速度与密度上有变化。避免反复倾斜同一块悬浮表面，或反复穿过同一个图形形状。

## 选择一种能解释动作的技法

| 情境 | 如何构建镜头 | 如何检查错觉 |
| --- | --- | --- |
| 一个小选区现在属于一个大得多的项目 | 让一个内部特征保持不动。通过移动摄影机揭示父视图。让相邻条目在略有先后的时刻各就其位。 | 这个特征是否仍属于完全同一个条目？它的邻居们是否有意义？ |
| 若干选项需要被理解为一组 | 在上下文中确立第一个选项。以短促的节奏只替换变化的区域。在选中项上放慢。 | 不逐个读标签，你能否认出这些备选项是同一个决策的变体？ |
| 一次计算改变了一个区域 | 用算得的遮罩、差值场、亮度（luma）或带符号距离来安排揭示的次序。允许其边缘有若干格的不确定性。 | 受保护的像素保持不变，且一旦结果可见，处理随即退场。 |
| 一个选择改变了物理表面 | 在材质响应所选值时保持网格与摄影机固定。从工作视图切到影棚灯光下的同一部位。 | 在两个渲染器中检查同一道接缝，包括法线、阴影与反射出的接触。 |
| 有东西穿过一条界面边界 | 在两个空间中都测量几何。只做一次父子绑定，并在真实的遮挡之后或沿一条可辨认的轮廓切换坐标系。 | 边框可以盖住一条边。转场无法解释多出的一份副本或速度的突变。 |
| 产品在编辑时间或声音 | 在它听得见的地方展示这次编辑。当有助于辨认时，让进入的声音比画面早几帧。 | 让播放头对着真实被编辑的音频走一遍，包括任何速率变化与第一个起音（transient）。 |

一个特效可以极短。在 60 fps 下一个有用的实验是：第 0–5 帧给第一次物理响应，6–13 帧给一次紧凑的转移，14–23 帧化解最后一条还在动的边缘，下一个节拍留给结果。一次持续的摄影机运动可能占满整小节。用相同的端点试一个更快和一个更慢的版本。保住进入与离开时的易读性。把特效分层放进产品内部，使用产品的颜色与真实几何。让镜头其余部分足够安静，以衬托这次变化。

## 把一条真实素材放上时间线

下面的例子把一段近距离的波形连接到编曲（arrangement）中的一个位置。它需要像[可运行的命令](/studio/tools)中那样把 scripts 目录放进 Python 路径，另外还需要 NumPy 与 Skia。请传入正在播放的那条素材的真实单声道采样。这个例子用一个实测的起音作为锚点。目的地请根据真实项目设定。

```python
import numpy as np
import skia as sk
import stage as st

def waveform(samples, transient, columns=720):
    signal = np.asarray(samples, dtype=np.float32)
    assert signal.ndim == 1 and len(signal) >= columns and np.isfinite(signal).all()
    assert 0 <= transient < len(signal)
    edges = np.linspace(0, len(signal), columns + 1, dtype=int)
    gain = 90 / max(1e-6, float(abs(signal).max()))
    body = sk.Path()
    for x, (a, b) in enumerate(zip(edges, edges[1:])):
        block = signal[a:b]
        top = -max(0, float(block.max())) * gain
        base = -min(0, float(block.min())) * gain
        body.addRect(sk.Rect.MakeLTRB(x, top - .5, x + 1, base + .5))
    focus = (columns * transient / len(signal), 0)
    return body, focus
```

**钉住起音**。在其目的地的位置上，把编辑器渲染在波形之下。让同一个播放头采样保持可见。移动过程中，从编辑器的真实背景里揭示其他轨道。镜头结束时，已放置的片段可以零位移跳变地替换这一层。用同一个采样时钟推进回放。下一部分中一个提前到来的声音，可以在它出现之前暗示更宽的构图。

```python
def clip_pose(t, focus):
    p = st.travel(t, .35, 1.05)
    target = st.arc(p, (960, 540), (1040, 512), (1160, 398))
    return st.Pose.focus(focus, target, st.zoom(3.2, .60, p))

def draw_transition(canvas, t, paint, body, focus):
    camera = clip_pose(t, focus)
    canvas.save()
    canvas.translate(camera.x, camera.y)
    canvas.scale(camera.scale, camera.scale)
    canvas.drawPath(body, paint)
    canvas.restore()
```

**若操作需要，就做一次局部揭示**。假设在频谱编辑器中的第二遍处理揭开了一段声音。使用真实选区的抗锯齿 alpha，以及来自该遍处理的时序场。按播放头从所选起音扫过的次序安排响应。让时间次序在各快门采样之间保持稳定。在局部坐标下一块裁得很紧的区域上预计算它。

```python
def spectral_gate(selection, transient_x):
    y, x = np.indices(selection.shape)
    distance = np.abs(x - transient_x)
    gate = st.reveal_mask(selection, distance, cell=(4, 3), jitter=.08, seed=18)
    return lambda t: gate(st.phase(t, .1, .3), feather=.18)
```

它返回 [0,1] 中的 float32 覆盖度。从零开始，并最终精确解析回原始选区，连半透明的边缘也不例外。在合成空间中把它应用到替换层上一次。对于非预乘、不透明的线性 RGB，使用 `before + alpha[..., None] * (after - before)`。若图层是预乘的且边缘被软化，注意避免把同一个 alpha 乘两次。让正常的编辑器在选区之外的每一刻都保持可见。把局部 cell 缩放到源纹理。在原生密度下试试几个像素。当 `cell=1` 且 `jitter=0` 时，同样的方法可以跟随一个连续的物理场。一小块区域性的处理就足够了。如果不加修饰的硬切效果更好，就省去它。

## 让声音带动一处局部

选择一个可能在物理上做出响应的元素。被敲击的膜中央会弯折，边缘保持固定。让一个短暂的接触凹痕随听到的敲击一同到达。第二次更柔和的响应可以在起音之后从它向外传播。这里 `x` 与 `y` 是以单位半径圆形垫为圆心的坐标，`t` 是以秒计的剪辑时间。用它来实现运动高光下网格顶点的小幅位移。载荷与响应在整个镜头里只需计算一次。

```python
import numpy as np
import rhythm

pad = rhythm.decode("pad.wav", rate=48000, stereo=True)
load = rhythm.pressure(pad, (620, 1080), window_ms=15, start=1.5)
skin = load.flex(hz=14, damping=.36)

def dent(x, y, t):
    r = np.hypot(x, y)
    return -.018 * np.maximum(0, 1 - r*r) * skin.at(t - .016*r)
```

在你自己的分轨（stem）上挑出可闻的频段。这里的数值只适合一个示意性的慢动作插入。比较自由衰减、阻尼回弹与静止帧三种做法。如果这个特效会震到文字、遮住操作本身，或对背景音乐起反应，就收敛它。参见[时序与测量](/studio/tools#drive-a-small-motion-with-a-recording)。

## 动态排印

要做[短语内部的一幅活动图像](/studio/graphic-tools#make-an-opening)、[一条轻重不匀的连续线](/studio/graphic-tools#follow-a-phrase)或[前景与背景沿同一条边切换](/studio/graphic-tools#coordinate-a-crossing)，请把这里的成形字形绘制（lettering）与 [graphic.py](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/graphic.py) 结合起来。

### 把阅读集中在一处

使用 regular 或 medium 字重的无衬线体。让主行保持简短。让它的最终墨迹居中，通常位于画面中部附近。特写视图上方单独一行居中文字也能完成同样的工作。没有旁白时，在手机宽度下、静音状态里，一边看动作一边读这行字。如果你必须在两者之间选择看哪个，就简化，或把两者的起始时刻错开。

在 1920 × 1080 下，为一个中心想法尝试 54–86 px 的可见高度。许多字体在这里对应约 76–106 em 像素。测量实际的轮廓，包括下延部（descender）。在 390 像素宽度下检查最终图像。让熟悉的 UI 标签保持从属地位。在更安静的相邻镜头旁，试一次更大的强调。避免粗重的海报字体、巨大的堆叠行、贴死左缘的口号、双重阴影、成串描边、RGB 错位、彩色重影和巨大的 3D 数字。保持产品的标识完整。

可选的 [kinetic.py](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/kinetic.py) 与[字形绘制工具](/studio/tools#keep-type-sharp-through-a-camera-move)使用同一个 scripts 目录、NumPy、Skia 与 HarfBuzz。用 `kinetic.title` 做展示行，`lettering.caption` 做小幅编辑叠字，`lettering.shape` 做忠实的 UI 文字或自定义几何。在最终的字体、字号、字重、字距与语言下对整段文本成形（shape）。前两个函数会检查元数据，以及（在可用时）H 的表观字重。它们把实际可见的墨迹收进安全区，溢出时会要求换一种排版。它们从不会背着你偷偷改变句子的大小。用 `lettering.py --specimen` 检查新字体。未归类的字体需要人工检查。

`title` 与 `alternates` 目前的默认值是在 1080 像素短边上的 88 em 像素。要沿用此前设计的尺度，请显式设置 `size`。同一个字号对短小写词、大写字母与下延部给出的可见高度可能差别很大。

#### 预留最终位置

把每个新**组**放在靠近它将被读到的地方。让有趣的运动在它腾出的空间里展开。这个例子假设浅色底、一个本地 sans 字体文件，以及以帧计的 60 fps 时间。它展示的是叠在一段音频录制变更示意之上的一句短语。请为影片另选新的词语与时序。

```python
import kinetic as kt

face = "fonts/Regular.ttf"
line = kt.title(face, "Hear the room", size=92, tracking=-.012)
phrase = kt.Phrase(line, ["Hear", "the room"])

def draw_line(canvas, f):
    for group in phrase.read(f, [0, 14], half=2.2, offset=(0, 18)):
        group.draw(canvas, 0xFF151722, start_color=0xFF647182)
```

起始那一刻第一组已经可以读清，垂直位移为 H 的 1.7%。等第二组到达时，第一组实际上已经静止。整行最终居中。要做直接硬切，就把偏移设为零并省略 `start_color`。把两者对着同一段声音做比较。要把这行字放到某个表面上，就在它离场时让整组随表面一起变换。在观众阅读时让文字保持合焦。

#### 短追加时的平衡

当短语从一个居中的词生长出来时，已有的组作为一个整体腾出空间。在新词出现前三帧开始移动这行字。给这次移位十六帧来落定。新墨迹可以更早进入合焦。

```python
def draw_balanced(canvas, f):
    for group in phrase.read(f, [0, 22], half=2.1, balance=True, lead=3, move=16):
        group.draw(canvas, 0xFF151722, blur=4)
```

使用 `balance=True` 时，`move` 控制整行重新居中所花的时间。每次移位都以零速开始、零速结束。这里从第 19 帧开始，到第 35 帧结束。快速而重叠的移位会叠加。省略 `move` 时，移位也使用新到墨迹的半衰期。[对着同一段声音比较两种时序](/studio/tools#time-a-single-line)。

`Phrase.read` 返回视野内的组。每个组暴露它成形后的原始 `ink`、放置偏移 `dx` 与 `dy`、平移后的墨迹边界 `box`，以及剩余比例 `remaining`。起始、提前量与半衰期要用同一套时间单位。剩余距离每过 `half` 个单位大约减半，到七个半衰期时恰好为零。曝光采样请使用小数时间。初始的局部 `offset` 也会影响第一个词。留意快速追加进入的过程，尤其在边缘处。旧行里的一处空隙，可能在抵达前几帧就派上用场。对非常长的追加，改为预留它的位置。`group.draw` 中可选的 `blur` 以像素为单位给该组一个初始柔焦。请节制使用。

#### 只替换结尾

当结尾变化时，用计划中各轮廓的并集把组一次居中。即使上延部（ascender）或下延部发生变化，也保持前缀不动。只在相继的选项能构成有意义的对比时使用它。

```python
import skia as sk

reads = kt.alternates(face, ["Hear the room", "Hear the voice"],
                      prefix="Hear the", size=92, tracking=-.012)
paint = sk.Paint(AntiAlias=True, Color=0xFF151722)

def draw_choice(canvas, f):
    canvas.drawPath(reads[int(f >= 54)].path, paint)
```

`alternates` 返回共享一条基线的完整成形文本串。只要从左到右的前缀稳定，它们就共享原点，并为最宽者预留空间。你可以把前缀本身作为第一个读法收进来，让结尾晚一点抵达。没有前缀时，每个版本各自按自己的墨迹居中。若有用，可用 `run.select` 只强调新词。若各选项宽度差异很大，比较一下切到完整新居中短语的做法。让每个变体都保持易读。永远不要让观众去解一个拼写谜题。

#### 让一幅小图接管

一个小形状就能赢得一次全屏切换。在[波形例子](/studio/type-and-vfx#put-a-real-take-on-a-timeline)中，把录制声音的一小段视图放进短语的*内部*。在起音接近时，给声音多留一点空间。起音那一刻，放下文字，以特写揭示同一个峰值。峰值的位置比在每一级尺度间平滑过渡更重要。

这段延续波形例子及其默认的 720 列。两个镜头使用相同的 `body`、`focus` 与时钟。这里敲击落在 60 fps 的第 52 帧上。`f` 是以帧计的小数曝光时间，`index` 是整数的输出帧号。请选择你录音中真实的敲击位置。

```python
import motion

sentence = kt.title(face, "Right on time", size=88)
before = sentence.select("Right")
after = sentence.select("on time")

def on_time(canvas, f, index, body, focus, ink, color):
    if index >= 52:
        draw_transition(canvas, (f - 52) / 60, color, body, focus)
        return
    prepare = st.travel(f, 39, 51)
    width = 218 + 82 * prepare
    a, slot, b = motion.row([before, width, after], 960, gap=29, safe=(174, 1746))
    shift = (960 - slot.center) * prepare
    for part, span in ((before, a), (after, b)):
        canvas.save()
        canvas.translate(span.dx + shift, 0)
        canvas.drawPath(part.path, ink)
        canvas.restore()
    x = slot.center + shift
    pose = st.Pose.focus(focus, (x, 540), width / 480)
    canvas.save()
    canvas.clipRect(sk.Rect.MakeXYWH(x - width / 2, 0, width, 1080))
    canvas.translate(pose.x, pose.y)
    canvas.scale(pose.scale, pose.scale)
    canvas.drawPath(body, color)
    canvas.restore()
```

给 `on_time` 传入两个填充画笔。挑一条在起音两侧都有足够信号的素材。静止时，光学居中的单元是包含声音在内的完整句子。第 51 帧时峰值恰在正中。第 52 帧切到同一个点上大得多的峰值。随后的摄影机运动于是有了另一个目的：展示声音落在了编曲的哪个位置。

检查这个小视图在手机宽度下是否仍是一段可辨认的声音。测试一次毫无铺垫的切换。对另一种产品，寻找一个同样具体、可读的细节。色板里一个被选中的颜色可以经受住切向成品印刷的剪辑点。插在两个词之间的随意图片通常会让阅读变慢。

#### 在文字行周围引入深度

分三遍来设计。先定下那行短字，以及必须被人理解的那个结果。接着让一组真实信息从它旁边经过。比如，两组搜索结果分别在第 10 帧和第 18 帧离开。被选中的答案在两者之间的通道里保持完全清晰。最后，为遮罩与局部模糊安排好时序，让较近的一组盖住旧视图中已被读过的一部分，而新答案已经可见。在纯白底上关掉所有阴影，看看转场是否仍显得有深度。

在中间帧处，检查每个平面上实际的内容。一行进入 diff 的真实代码、该 diff 内部的一块有色区域，以及预览中最早出现的变化，可以提供三种速度。引入一个建模物体来充当第三层会改变主题。把材质、表面与光照的习作留给那些确实需要实体图像的创作简报。

比较可读性的最后时刻与新信息的第一帧。一个形状可以在高速中一帧内切入，而它的铺垫与收尾各自持续半秒。沿同一方向继续。把中段过程一路逐帧检查过去。围绕实际墨迹[检查净空](/studio/type-and-vfx#protect-a-line-while-something-crosses-it)，包括曝光状态。如果转场变得比结果更抢眼，就回到干脆的硬切。

### 会腾出空间的短语

下面的工具提供更醒目的干预手段。先测试直接硬切与上文更安静的处理，当动作确实需要时再使用它们。

```python
import kinetic as kt

line = kt.title("fonts/Regular.ttf", "Keep the last take", size=94, tracking=-.015)
thought = kt.Phrase(line, ["Keep", "the last", "take"])

def draw_thought(canvas, frame):
    words = thought.at(frame, [0, 20, 49], duration=[16, 13, 18], lead=7, move=19)
    for word in words:
        _, top, _, bottom = word.box
        word.draw(canvas, 0xFF151722, lift=bottom - top + 3, blur=4,
                  accent=0xFF326AF8, mask=True)
```

让新组跟着想法或音乐走。这里第一个词在第 13 帧开始移过去。第二组晚七帧开始，那时开口已经宽得足以被注意到。最后一部分有它自己的延迟。只有当观众还有时间读出原来那里是什么时，提前移位才有用。与让文字停在最终位置的做法比较。那个版本使用原始的 `word.ink.path`，配上你自己的遮罩。

每个 `Word` 暴露 `ink`、一个水平 `dx`、从零到一的 `phase`，以及在当前水平位置下静止时的垂直边界 `box`。这些让设计者可以替换新的绘制方法。自带的绘制器在需要时使用一次被裁剪的升起，以及一道移动的颜色前锋。普通的显现式切入可以直接使用路径。给活动短语它自己的质感。让相邻的词保持正常对比度。这个例子是对间距的一次测试，不是一份规定好的动画。

用 `line.select("take")` 取一个处在真实位置上的完整词。`line.clusters` 把组合附标与连字归组。`Phrase` 能把整词归组成口语单元，并处理重复的词。让连写文字保持相连。混合方向或字体回退请使用完整的排版引擎。检查实际印出的轮廓。

### 保住身兼两职的字母

假设一个收件箱工具可以朗读收到的消息。在画按钮之前，试着把 “unread” 变成 “read aloud”。观众可以追随中间那四个字母，看着它们的意义发生转变。对两个完整短语都做成形。给共享的字母一次连续的曝光。

```python
import skia as sk
import kinetic as kt

waiting = kt.title("fonts/Regular.ttf", "unread", size=158)
speaking = kt.title("fonts/Regular.ttf", "read aloud", size=145, tracking=-.01)
reading = kt.SharedText(waiting, speaking, "read")
dark = sk.Paint(AntiAlias=True, Color=0xFF17191E)
voice = sk.Paint(AntiAlias=True, Color=0xFF185ADC)

def change_verb(canvas, frame):
    # Frames 23 to 42 of this 60 fps study. Keep the four letters visible.
    u = min(1., max(0., (frame - 23) / 19))
    reading.draw(canvas, u, dark, accent=voice)
```

先在字母同色的情况下看这个转场。如果运动成立，再考虑换墨色能在哪里帮忙。这里，把 “read” 已经持有的那种蓝给语音波形。换一个简报，你也可以在那几个字母周围放一个选区，把它们移进一个可编辑的字段。如果有观众开始把消失的片段读成一个独立的词，就换一种断行。

`SharedText` 从零开始计次。若一行中是第二个 “in”、下一行中是第一个，使用 `occurrences=(1, 0)`。请指定精确的文本，包括大小写。绘制器从保留组的左右两个边缘做擦除（wipe）。两侧都需要留出间隙。对于悬出边界的字形或另一种动作，直接绘制一次 `reading.path(eased_progress)`。它返回一条插值后的 Skia 路径。剩下的 `reading.leaving` 与 `reading.entering` 组请自行调度，保持所有连笔完整。可选的 `offset=(dx, dy)` 以输出像素为单位。让这个偏移在两端都归零。

构造在完整的成形组、轮廓与点之间做比较。使用同一款字体与相同的变体（variation）设置。某些上下文字形与连字无法在两个短语之间保留。选一个稳定的部件，或让它原来的轮廓交棒给另一个形状。避免把不相关的字母互相拉扯到一起。

### 让一笔展开成字母

一条画出的线没有孔洞。一个词有。给两个形状相同的水平跨度，然后让笔画在每个字母的墨迹需要处分隔开来。在这个例子里，一条校对下划线本身变成了修改内容。右边缘多等了一会儿。到第 22 帧时，变化在各处都已完成。

```python
import numpy as np
import kinetic as kt

correction = kt.title("fonts/Regular.ttf", "Wednesday", size=136)
crop = (400, 400, 1120, 280)
letters = kt.ink_mask(correction, crop)
a, _, b, bottom = correction.ink
base_y = int(round(bottom - crop[1] + 9))
stroke = np.zeros_like(letters)
stroke[base_y:base_y + 5, int(a - crop[0]):int(b - crop[0])] = 1
reveal = kt.InkFlow(stroke, letters, guide=base_y + 2.5)

def proof_mask(frame):
    p = max(0, min(1, frame / 22))
    return reveal.at(p * p * (3 - 2 * p), stagger=.38)
```

用返回的覆盖度把一种墨色合成到裁剪区上。若要改变摄影机尺度，就在同一坐标下从原始轮廓绘制完成的词。垂直移动时，每一列可以从自己的引导线分开、闭合或浮现。把实测的高光或曲线作为引导高度数组传入。当两端需要同时移动，或某个特定位置应当领先时，把 `order` 设为一个从零到一的逐列数组。水平移动时，转置两个遮罩与输出。检查中间帧。如果字母形状坍缩成尖刺，换一个方向、缩短转移，或改用一次成形的切换。一个配准好的视觉关系必不可少。

### 有东西穿过时保护文字行

一条下划线可以在一个词上方掠过半秒，却只在某一帧勾到下延部。在同一个输出裁剪区里分别检查各层 alpha。对于 “Wednesday” 那个例子，试着在它蓄意变成字母之前，分小步抬高这条线。

```python
def underline_test(lift):
    moved = np.zeros_like(stroke)
    moved[base_y - lift:base_y - lift + 5] = stroke[base_y:base_y + 5]
    return kt.ink_contacts(letters, moved, gap=4)

first_tight = next((dy for dy in range(16) if underline_test(dy).any()), None)
```

用一种对比强烈的校对色绘制返回的像素。降低或缩短这条线、调整路径，或更早开始它的变形。保持最终画面干净。在困难运动的**每个曝光采样**上重复这项检查。两个清晰的帧中心可能掩盖它们之间的一次重叠。还要检查合成后的模糊、解码出的影片与缩放后的手机图片。

这些遮罩保存从 0 到 1 的覆盖度。默认阈值 1/16 会把抗锯齿边缘计入。间距为零会标记出共享的像素。正整数会把位于受保护墨迹该半径内的像素中心计入，斜向也不例外。使用小的裁剪区与两个形状的可见部分。想要更细的检查，就同时提高分辨率与间距。在物体应当保持分离的时候运行它。刻意的重叠需要另做一次视觉复查。

#### 底色切换时保持文字行清晰

一条斜边可以在文字不动的情况下变换整个场景。试着让这行字在浅色表面上用深墨、在深色表面上用浅墨。每个表面都要**连同**它的文字一起绘制。用一张覆盖度遮罩把两块完成的底板合成起来。如果摄影机看到边缘在运动，就在每个快门时刻重复那次合成，然后把结果取平均。分别模糊背景、再把一个清晰的词反相叠在其上，会给字母带来一圈脏边。让边缘移动得更快或改变它的角度，可以用更少的时间让一条细笔画脱身。

为这个裁剪区做两个配准过、调色一致的版本。第二个版本只省去文字。保持同样的颗粒、位置、遮挡物与光。在这个例子里，`letters` 是上一节得到的原始覆盖度。请传入真实的 RGB 图像，以及与整部影片相称的宽度。

```python
def check_crossing(with_words, bare, width=1920):
    alpha, change = kt.ink_change(letters, with_words, bare, scale=390 / width)
    core = alpha >= .35
    if not core.any():
        raise ValueError("Inspect the type size at the viewing resolution.")
    return core & (np.abs(change) < 22)
```

把指示出的像素当作临时叠加层来看。这些示例阈值找出笔画上薄弱的部分。变化为正意味着字形绘制提亮了底色；为负则意味着它压暗了底色。短暂的正负号翻转可能是有意为之。要寻找的是：整个字母消失、一条细笔画连续几帧变灰，或恰在观众需要阅读时文字下方出现镜面反光。在添加文字特效之前，先移动热点、腾出更多空间或推迟下一次入场。

传入紧凑、相互匹配的 `uint8` RGB 裁剪区。结果是一对二维数组。覆盖度与带符号的亮度变化使用同一种区域归约。第二个数组使用带 Rec. 709 权重的 8 位码值。它的正负可能在单个归约像素内互相抵消。裁剪区有它自己的采样网格。请检查实际缩放并编码后的帧，尤其是微小偏移会改变结果的时候。繁忙的背景、颜色、陌生的拼写或时序，即使在高对比度下也会影响阅读。

### 每种特效各司一职

| 意图 | 构建方式 | 需要提防的失败 |
| --- | --- | --- |
| 一个词拉开一道缝 | 把新材料放在下面。对旧墨迹应用 `kt.divide(canvas, run, paint, gap, origin=(x,y), normal=(1,.24), slide=distance)`。沿法线方向量取开口宽度。在背景中开一道相配的缝。 | 间隙与滑动都为零时，未切割的路径只绘制一次。在阅读结束之前，别让这道缝碰上细笔画。完整词之间的断开请用 `motion.row`。 |
| 一个控件更换句中的一个对象 | 用 `motion.exchange` 预留足够的宽度。把两段成形文本串在同一基线上对齐。在交换期间把它们传给 `kt.roll(canvas, old, new, progress, paint)`。在翻卷结束前，让相邻的词留在两者并集之外。 | 过早收缩会裁掉一个较宽的离场词。运动中的文字保持真实比例。`progress` 请取自一条缓动曲线，然后保持在新值上。 |
| 一个词穿过一片运动的场域仍可读 | 只给它的轮廓填充渐变。让一条柔和的前导条带穿过被强调的词。把宽度绑到它的大写字高（cap height）上，然后撤掉条带，让它变成同色的一个控件。 | 明亮底色上的浅色前景会耗费阅读时间。标出第一个**可读**的帧。横跨所有文字的渐变不构成任何强调。 |
| 一个区域改变分辨率 | 配准两个裁剪区。按沿作用边缘的距离、高光的位置或某个真实数据场来为格子排序。`kt.PixelPass(old, new, order, cell=11, jitter=.07, seed=13)` 只构建一次。在短暂的变更期间调用 `.at(progress, width=.32)`。 | 请使用紧凑的裁剪区、相互匹配的 RGB 或预乘 RGBA 数组，以及处于裁剪区坐标系中的二维次序场。受保护区域用同一个遮罩放回。不要混入非预乘的透明 RGB 或不相干的图像。 |
| 一次运动释放出细小细节 | 按长度采样真实边界。给每个碎片局部切线方向与一次短促的向外冲量。在速度上施加阻力。按离起始边缘的距离错开寿命与成组大小。从运动的东西那里复用面积、颜色或方向。 | 碎片必须赶在下一个重要词之前消失，避开阅读区域，并跟随与源相同的那台摄影机。几粒精确的碎屑足以传达一次释放。 |
| 一幅图形变成产品实证 | 把图形中的文字选区或剪辑点对应到一个实测的高光或控件上。在周围状态聚拢时保持那个点不动。让依赖的控件带一点延迟地动起来。 | 保留可辨认的地标。使用真实的排印、数值、控件与操作顺序。一个漂亮的悬浮图标很少能证明功能。 |

对于一次局部像素变更，次序场决定先后。在配准好的两块底板交换位置之前，一条窄带会让每个格子先做短暂的平均。在最粗的位置只有格子均值发生交叉。未受影响的像素保持锐利。在一次短促的运动内部评估，通常不到一秒。更大的带会同时卷入更多格子。当旧边与新边已经完全吻合时，直接硬切更可取。

**给实证取景**。对小型标签，测量原始控件，包括字重、字距、圆角、字形与图标笔画。让重要的标签从一开始就清晰可读。给摄影机运动一个理由，而不只是把文字变大。避免一个脱离语境的快捷键。在同等尺度下把实证与一手图像作比较。

**检查会变化的数据**。把对齐点固定下来。对时间码，测试最宽的值、分隔符以及数字翻动的那一瞬间。对键入的搜索，以可信的节奏显现最后几个字符，保持光标宽度，并展示搜索带回了什么。当选区变化时，尊重哪些字母被高亮，以及宿主需要多久才能响应。让次级文字随其母体一起移动。

## 专业几何

当存在真实拍摄的孔径、模塑内嵌件或定制硬件部件时，有用的几何可以从一条填充的矢量路径出发。可选的辅助函数 `lettering.field(path, resolution=640)` 需要 SciPy。它先解决重叠，然后以局部绘制单位存储到可见边界的带符号距离。内部为负。只计算一次。在一条细边上保留多个采样。在开孔处与轮廓足迹之外检查正负号。`field.at(x,y)` 与 `field.solid(x,y,z,depth,bevel)` 使用 NumPy 坐标。让倒角小于最细笔画的一半。在整个运动过程中检查部件是否装得进它的外壳。

对于光线步进（ray marcher），把 `field.data` 作为一张线性过滤、边缘钳制、不带 mipmap 的 R32F 纹理上传。第 0 行对应原始路径的顶部。在版本声明之后插入 `lettering.INK_GLSL`。把 `field.xywh` 作为矩形传入。从相邻的距离值恢复法线，偏移先取约一个场纹素。把光线变换到运动物体的坐标系里，再把法线旋转回世界空间。保持缩放均匀，或按最小的轴缩放来减小步长。

```glsl
uniform sampler2D profileMap;
uniform vec4 profileRect;
float panelSurface(vec3 localPoint) {
    float d = inkDistance(profileMap, profileRect, localPoint.xy);
    return inkSolid(d, localPoint.z, 3.0, 0.4);
}
```

对于明确的字形绘制或 logo 构造简报，`Ink.trace(a,b,contour=i)` 按弧长返回所选轮廓的一部分。`perimeters` 给出每条轮廓的长度。`Ink.opening(seed,aspect=16/9)` 估算一个封闭区域内的净空。在渲染器中检查实际的侧壁、角度与倒角。这些是几何工具。一部正常的发布影片很少需要摄影机飞过一个字母。

## 对运动做最终签收

在手机上静音观看。每个短小的段落里，你能指出什么变了吗？再开着声音看一遍。记下那些事情恰好在该发生的时刻发生的瞬间。对最缺乏说服力的那个镜头，在同等音量下比较直接硬切与最雄心勃勃的处理。检查两侧各一帧，以及一段穿过峰值速度的移动条带。检查细线条、彩色镶边、重影、文字清晰度、光的连续性与曝光。当动作因此读得更清楚，或结果因此变得非凡时，这个特效才配得上它的位置。
