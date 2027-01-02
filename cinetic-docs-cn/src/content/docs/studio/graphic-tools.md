---
title: "图形工具"
---

# 图形工具

在影片里[选定交接](/studio/motion-design#choose-the-handoff)。用下面的简短搭建配**一个**示例即可。每一节都可以单独尝试。把示例文案、时序、手势和画面美术换成你自己的。Python 辅助函数是可选的。

| 任务 | 示例 |
| --- | --- |
| 引导阅读 | [跟随一个短语](/studio/graphic-tools#follow-a-phrase)、[给入场加一道快门](/studio/graphic-tools#keep-the-word-sharp-at-rest)、[错开一次动作](/studio/graphic-tools#vary-just-the-starts) |
| 让句子保持连贯 | [打开一个空位](/studio/graphic-tools#make-an-opening)、[重写两处文字](/studio/graphic-tools#rewrite-a-line)、[改变一个词的字重](/studio/graphic-tools#let-pressure-change-one-word) |
| 让笔画动起来 | [让一行文字贴合路径](/studio/graphic-tools#let-the-line-follow-the-subject)、[边画边修正一笔](/studio/graphic-tools#revise-a-stroke-while-it-is-being-drawn)、[印上一条弯带](/studio/graphic-tools#keep-artwork-and-lettering-on-one-surface)、[作画](/studio/graphic-tools#draw-part-of-a-textured-stroke)、[摊平](/studio/graphic-tools#unroll-a-painting-into-a-control) |
| 把一个形状带进新画面 | [对齐轮廓](/studio/graphic-tools#give-a-stroke-another-job)、[保住字腔](/studio/graphic-tools#keep-the-opening-inside-a-letter)、[从一笔撑满画面](/studio/graphic-tools#fill-the-frame-from-a-stroke)、[在一条边上换掉两层](/studio/graphic-tools#coordinate-a-crossing)、[融合墨迹](/studio/graphic-tools#paint-moving-ink) |
| 用字形绘制承载镜头 | [托住投影](/studio/tools#play-footage-through-type)、[换掉印刷网点里的墨色](/studio/effects#hold-the-edge-on-type) |
| 排布一组元素 | [守住阅读空间](/studio/graphic-tools#move-a-collection-around-the-read) |
| 检查一次转场 | [找出碰撞与被盖住的字母](/studio/graphic-tools#check-a-moving-line)、[量一量接缝](/studio/graphic-tools#compare-both-sides-of-a-cut) |

## 搭建绘图环境

本项目请使用[本地 Python 环境](/studio/tools#keep-type-sharp-through-a-camera-move)。把已安装技能的 `scripts` 目录加进 Python 路径。下面的绘图都以像素为单位，画在 1920 × 1080 画布上。请自备一款有授权的常规宽度无衬线字体。每个示例共用的变量与导入如下。

Skia 场景请以不透明背景作为每帧的起点。把 `g.rgb(surface.makeImageSnapshot())` 返回给 `stage.render`。它会直接从 CPU 栅格读取 RGBA 或 BGRA，并返回一份新打包的 RGB 数组。绘图表面用普通的 8 位 sRGB 即可。通道转换可以用 OpenCV，但并非必需。在共享机器上，给它分配的 worker 线程要和 FFmpeg 的线程一起纳入预算。改动任何渲染路径之前，先按最终尺寸量一个运动镜头，并逐像素比较几帧。

形状要缓存在帧循环之外。字体路径换成你自己的。

```python
import numpy as np
import skia as sk
import graphic as g
import kinetic as kt
import motion
import stage

font = "fonts/Regular.ttf"
black = sk.Paint(AntiAlias=True, Color=0xff171612)
blue = sk.Paint(AntiAlias=True, Color=0xff2746ed)
```

## 跟随一个短语

当一个想法适合向前推进时选这一招。翻译句、口播引语或移动的高亮都可以**在行内有一个终点**。在每个口播语组应当聚焦的地方设一个提示点。每个提示点上都有一组文字完整可读。即使还没到下一个提示点，眼睛也应该能跟上文字。长距离的横向移动留给有意图的强调。

```python
run = kt.title(font, "Can you hear the difference?", size=89)
speech = kt.Phrase(run, ["Can you", "hear", "the difference?"])
track = g.Follow(speech, [8, 24, 49], span=(180, 1740), holds=[5, 11, 0])

def focus(canvas, frame):
    read = track.at(frame)
    read.draw(canvas, 0xFF151617, rest=0xFF75716B, blur=1.2)
    return read.box
```

`holds` 是可选的停留时长，单位与标记点相同。在这个例子里，注意力从 8 停留到 13，移动到 24，并在 35 之前一直停在那里。每个新标记点之前要留一点移动时间。没有 holds 时，阅读点会一路滑过整行。

`box` 会给出整行过程中可见的 LTRB 边界。它可以驱动移动的选区、聚焦遮罩或开场。字母组保持成整体。要控制单个词，就绘制当时返回的 `groups`。每一组都有塑形好的 `ink`、共享的 `dx`，以及一个从零（聚焦中）到一（静止时）的 `remaining` 值。

短句可以让文字在 `span` 内保持不动。要走一次从容的长距离横移，就用[字形绘制](/studio/tools#keep-type-sharp-through-a-camera-move)塑形单个 run，并设一个更窄的阅读区间。这样整行文字就能以连续速度在提示点之间移动。`span` 控制活动位置。周围文字的裁剪请自己设置。检查第一个词和最后一个词、每次交接的两侧，以及任何被裁到的上下文。如果观众得追着名词跑，就改写句子。

## 让词静止时依然锐利

快速入场只需要在**移动过程中**有曝光。漫长的叠化、柔和的辉光或几层错位副本，都可能让这行字落定之后依然发虚。试试在一条干净边缘之下做单侧入场。把塑形后的组作为整体平移，只对它真实的移动量做曝光。

```python
answer = kt.title(font, "One more turn", size=102, tracking=-.03)
black = sk.Paint(AntiAlias=True, Color=0xff15151d)

def placed(f):
    path = sk.Path(answer.path)
    path.offset(0, 122 * (1-stage.arrive(f, 6, 24)))
    return path

def enter(canvas, frame):
    canvas.save()
    canvas.clipRect(sk.Rect.MakeLTRB(0, 0, 1920, answer.ink[3] + 2))
    g.expose(canvas, placed, frame, black, shutter=.4, samples=12)
    canvas.restore()
```

这里的 `frame` 是帧号，可以带小数部分。`path_at` 为每个瞬间提供一条填充路径。墨迹可以带一个静止的着色器。相同的姿态保持矢量级锐利。曝光缓冲会跟随可见的裁剪范围。如果某一帧移动了 70 像素，0.4 的快门会把墨迹摊开约 28 像素。本地试试 14–28 个采样，并检查最细的主干笔画。在剪辑点上用 `cut=True`，让全部采样都取自入场一侧。

满幅标题要用未经缩放的绘图画布。如果父级把画面放大了，就把 `density` 调高到匹配。遇到遮挡变化、移动的颜料、动画相机或多层叠压，就用 [stage](/studio/tools#render-and-mix) 对它们的**合成结果**采样。每个运动层各选一种曝光。把两种曝光套在同一个动作上，会让它过于发糊。

## 只让起点错开

在[第四个实时习作](/studio/motion-design#try-the-live-studies)里，把九个相同跳跃的起点错开，就让一个词变成了波浪。在两种不同的延迟下比较**同一时刻的同一画面**。对这句话来说，动作本身就是重点。在普通行文里，口播语组要保持在一起。

先把整行文字塑形完成。在基线上看起来严丝合缝的一对字母，等其中一个越过另一个时可能相撞。在抬升**之前**只把过紧的缝隙打开，整个交叉期间保留这个空间，最后一个字母落定后再还回去。这里的 `step` 是 60 fps 下以帧计的非负延迟。

```python
title = kt.title(font, "Everybody", size=206, tracking=-.02)
letters = title.clusters
room = stage.row_offsets([(a.ink[0], a.ink[2]) for a in letters],
                         gap=7, limits=(160, 1760))

def passes(frame, step):
    end = 38 + (len(letters)-1)*step
    opened = stage.travel(frame, 0, 10) * (1-stage.travel(frame, end, end+10))
    for i, (a, dx) in enumerate(zip(letters, room)):
        age = frame - step*i
        p = stage.phase(age, 10, 38)
        path = sk.Path(a.path)
        path.offset(dx*opened, -190 * (4*p*(1-p))**2)
        yield path

def lift(canvas, frame, step=3):
    def moving(f):
        ink = sk.Path()
        for part in passes(f, step):
            ink.addPath(part)
        return ink
    g.expose(canvas, moving, frame, black, shutter=.36, samples=8)
```

用 `step=0` 看 24 帧和 36 帧，再用 `step=3` 看一遍。下一次变化的时刻从上一次落定开始起算。比如，把延迟转移到某个标记中三条笔带的起点上。用 `dict(enumerate(passes(f, 3)))` [检查真实接触](/studio/graphic-tools#check-a-moving-line)。一个塑形簇可能包含不止一个字符。对连写文字，要按视觉顺序使用连续的词组，并保持连接处完好。

## 让线条跟随主体

当真实的路线、接缝或弯曲本身很重要时，就让一条可读的线穿过去。字母要保持足够直立以便阅读。在曲线上短短骑一段，再干脆利落地离开，往往比绕着整个画面兜圈更有效。

```python
words = kt.title(font, "By the river", size=102, tracking=-.02)
typeway = g.TypeOnPath(words)
x = np.linspace(0, 1920, 193)

def bend(canvas, strength):
    # This profile would come from the river in the artwork.
    y = 540 + strength * 52 * np.sin((x - 960) / 270)
    river = motion.Polyline(np.column_stack((x, y)))
    canvas.drawPath(typeway.at(river), black)
```

让路径从文字中心直线穿过、`strength=0` 时，线条会回到原始墨迹。会变化的曲线要在每次曝光时重建；固定不变的可以缓存。`at` 的第二个实参按**沿曲线的距离**推进，单位是输出像素。开放端要延伸得足够远，能容纳每一个簇的中心，包括最后一个离开画面的。直线出画就用 `typeway.at(river, distance, extend=True)`，沿两端切线继续延伸。在剪辑点之前和下一次曝光时检查字形绘制。闭合路径会回绕。要分色就用 `pieces`，它返回原始墨迹与放置后路径的成对结果。

画出来的搜索线、下划线或高亮，让笔和墨迹用同一条路径。`river.segment(0, distance)` 返回两端笔尖以及之间的拐点。把笔尖放在最后一个点上。等一条有辨识度的笔画真正出现后，再让匹配结果登场。拖尾的部分可以晚一点开始，也可以倒着走。在闭合环线上，可以越过其长度继续前进以跨过接缝，一次最多绕一圈。

文字以塑形后的簇为单位骑在曲线上。对连写的字形绘制或转场中的长单词，试试 `g.TypeOnPath(words, groups=["By the", "river"])`，让每一组保持刚性。留意最紧的内侧间隙。字母相撞时，就放缓转弯、加大半径或缩短这行字。一条锐利的线回到它的精确位置时，可能正好落在最后一个音节上。

### 边画边修正一笔

一道粗糙的笔迹可以在一次绘制中变成它被认可的画法。两端笔尖要对位。对齐每个环的顶部、每个拐角，或手写线改变方向的位置。修正随笔尖一起推进。让某个词、文件地址或其他证据保持不动，以展示修改之后保留下来的东西。

```python
rough = [(320, 580), (410, 499), (587, 413), (681, 553),
         (994, 594), (1210, 467), (1460, 500)]
clean = [(320, 580), (570, 405), (874, 590),
         (1000, 590), (1210, 441), (1460, 500)]
pair = motion.stroke_pair(rough, clean, [(2, 1), (4, 3), (5, 4)], spacing=4)
run = pair.arc()
pen = sk.Paint(Color=0xff252738, AntiAlias=True, StrokeWidth=20,
               Style=sk.Paint.kStroke_Style, StrokeCap=sk.Paint.kRound_Cap,
               StrokeJoin=sk.Paint.kRound_Join)

def correct(canvas, f):
    line = pair.at(motion.sweep(f, 10 + 28 * run, 10))
    canvas.drawPath(sk.Path().addPoly([tuple(p) for p in line], False), pen)
    if 5 < f < 33:
        # Keep the tip on the moving drawing, halfway through the local change.
        x0, y0 = (np.interp((f - 5) / 28, run, component) for component in line.T)
        canvas.drawCircle(x0, y0, 16, blue)
```

两条线都从第一个点走到最后一个点。只提供内部对位点，且在两条路径上都按递增顺序给出。每个数字都是从零起的顶点索引。如果某条线的笔尖走向不对，先把它反转。`run` 是沿原始线的分数距离。每一段都保留两份画法中的每个拐角。检查各对位点之间的手势是否仍然成立。封闭形状请用[对齐的轮廓](/studio/graphic-tools#give-a-stroke-another-job)。

### 让画面与字形绘制共处一个表面

观众在跟随一条路线时用 `TypeOnPath`。墨迹是**印在会弯曲的东西上**时用 `Ribbon`。第二种会真正扭曲笔画。在靠近变化处的四帧上两种都试一遍，然后检查最长的阅读停留。长阅读用平缓的弯曲。

```python
words = kt.title(font, "By the river", size=102, tracking=-.02)
x = np.linspace(0, 1920, 193)
printed = g.Flex(words.path, step=2)
flat = (0, 420, 1920, 660)

def turn(canvas, strength, art=None):
    y = 540 + strength * 52 * np.sin((x - 960) / 270)
    strip = g.Ribbon.along(motion.Polyline(np.column_stack((x, y))), 240)
    if art is not None:
        strip.draw(canvas, art)  # Skia image of the flat design, here 1920 by 240
    else:
        canvas.drawPath(strip.band(), blue)
    canvas.drawPath(strip.map(printed, flat), sk.Paint(Color=0xfffcfcfe, AntiAlias=True))
    return strip.at(.65, .5)  # same point on the moving illustration
```

两条边各自独立动画时，给 `g.Ribbon(first, second)` 提供对应的两条边。一份共享的分数 `knots` 列表把接触点沿源线排布。每个四边形都要保持凸。两边交叉时，就放缓转弯或收窄间隙。远处的段落也要检查是否重叠。用 `band(start, stop)` 裁出一段或挂上第二层。轮廓、接触点和图像都使用同一套坐标。为最大的屏上视图保留足够的细节。字形绘制周围要带上源图留白。把展平的第一帧和最后一帧与原始画面比较。

### 只画有质感笔画的一段

让一个印章、一处手写修改或动态 logo 贴附在移动的一端笔尖上。采样笔画的中心、宽度，以及每一遍经过的时刻。画面、工具位置，以及类似笔毛压进纸面的声音，都用同一组数值。一次停顿和一次轻扫同样重要。

```python
def stroke_pass(image):
    a = np.linspace(-np.pi/2, 1.5*np.pi, 251)
    pen = np.column_stack((960 + 470*np.sin(a), 540 + 190*np.sin(2*a)))
    path = motion.Polyline(pen)
    band = g.Ribbon.along(path, 53 + 18*np.cos(a))
    layer = band.prepare(image, divisions=6)  # cache a painted strip, left to right
    times = (0, 9, 22, 38, 50, 76)
    distance = (0., .09, .31, .56, .56, 1.)
    def paint_stroke(canvas, frame):
        t = float(np.interp(frame, times, distance))
        layer.draw(canvas, stop=t, feather=.012)
        return band.at(t, .5)
    return paint_stroke
```

这个示例会自交。画到一半就停。交叉处应该只看得见第一遍。到结尾时第二遍盖住第一遍。若用屏幕空间的裁剪路径，第一次接触时两遍都会露出来。而这个印章读取的是**原始画面**中的 `start` 和 `stop`，所以每一根纤维都待在自己的位置上。从当前笔尖减去一段选定距离开始，就能留下一条移动的尾巴。要塑形笔尖，就把一个带 alpha 边缘的 Skia shader 作为 `mask` 传入，坐标用图像自身的像素坐标。

横截面要保持凸。图像半透明或有意重叠时，在其长边里画入透明留白，并设 `bleed=0` 以避免额外重叠。边缘硬朗的不透明画面用默认 bleed，可以得到平滑的轮廓。实际弯曲变了就要重新 prepare。示例用短小的线性区间来保证停顿精确。手绘的手势则用录制的时间，或一组密集且间距平滑的采样。

### 把一幅画摊平成一个控件

时间图表可以承载一幅画的实际颜色与粗细。地图上的一笔可以拉直成用来挑选路线的条带。让每个点在两幅图像里都有位置。选择观众已经认得的枢轴，比如移动的笔或一个车站。点与点之间的直线混合会把折返的段落压塌。`Bend` 在站点之间插值距离与方向，让表面在整个半圈中都保持连续。

```python
def unroll(image):
    s = np.linspace(0, 1, 121)
    x = 340 + 1240*s
    y = 520 + 166*np.sin(2*np.pi*s)
    bent = g.Ribbon.along(motion.Polyline(np.column_stack((x, y))), 86)
    width = 17 + 64*(.5 + .5*np.cos(5*np.pi*s))
    flat = g.Ribbon(np.column_stack((x, 800-width)),
                    np.column_stack((x, 800+width)), knots=bent.knots)
    bend = g.Bend(bent, flat, pivot=.5)
    def turn_page(canvas, t):
        pose = bend.at(t)
        pose.draw(canvas, image, divisions=6)
        return pose.at(.5, .5)
    return turn_page
```

默认情况下枢轴在两份画法之间走直线。给 `at` 传 `pin=(x, y)` 可以显式掌控它的走向。两个表面需要相同的绕向和匹配的画面坐标。时间与距离不一致时要仔细选 knots。想要不同的旋转，试试构造器的 `turns=1` 或 `-1`。检查整个运动过程。急弯的内侧折叠时，先调整形状。如果在那里改变宽度说得通，就用 `bend.at(t, narrow=True)` 限制局部宽度。远处的部分仍可能交叉。使用带留白的固定纹理，并确认哪一遍应该在上层。

## 打开一个空位

在插入内容的确切位置打开一道缺口。词句更替时，句子里保留下来的两部分要钉在原来的基线上不动。

```python
a = kt.title(font, "Just a minute", size=98)
b = kt.title(font, "Just half a minute", size=98)
slot = g.Slot(a, "Just", "a minute", to=b)

def draw(canvas, p, extra):
    # p is an eased phase. extra opens room for imagery in output pixels.
    view = slot.at(p, extra=extra, safe=(100, 54, 1820, 1026))
    view.draw(canvas, black)
    if p > .6:
        # The arriving word rolls through the slot on the same baseline.
        t = min(1., (p-.6)/.4)
        slot.insert(canvas, view, black, incoming=True, dy=146*(1-t),
                    clip=view.box(132))
    return view
```

`view.start` 和 `view.stop` 跟随可见的内侧边缘。`view.box(height, pad=…)` 给出一个 LTRB 盒子。要等到足够的空间再动手。用 `left_share=0` 让扩张不占左侧，或用 `1` 钉住右侧。想开合同一行文字，就省略 `to`，只动画 `extra`。做替换时，先清空旧的中段，移动两侧，再引入新的中段。给 `insert` 传 `dy` 和一个 `clip` 盒子，可以为移动中的插入内容做遮罩。换成一整幅图片就省略这次调用。保持相同的字体、字号和字距。两侧都要保留完整的塑形簇。

## 重写一行

假设分享从一张照片扩展到整本相册。让文字在同一个动作里完成更替。让 “Share” 和 “with” 保持在视野内。让最后一组晚一小拍接上。句号跟住最后一个词。两份最终读法都按实际尺寸塑形。

```python
small = kt.title(font, "Share one photo with Kim.", size=78)
large = kt.title(font, "Share the album with everyone.", size=78)
share = g.Rewrite(small, large, keep=["Share", "with"])

def expand(canvas, frame):
    def ease(start, end):
        t = min(1., max(0., (frame-start)/(end-start)))
        return t*t*(3-2*t)

    held, changes = share.at(ease(0, 15))
    canvas.drawPath(held, black)
    for i, part in enumerate(changes):
        p = ease(6+5*i, 22+5*i)
        view = (part.baseline-74, part.baseline+23)
        part.draw(canvas, blue, dy=-105*p, mask=view)
        part.draw(canvas, blue, incoming=True, dy=105*(1-p), mask=view)
```

`at` 负责设定间距。每个替换都有自己独立的时钟。`part.old` 和 `part.new` 两条路径已经跟随它们在这行字里移动的空间。改用图片的话，就跟随 `part.start`、`part.stop` 和 `part.baseline`。遮罩的上下边界是绝对值。要按实际的变音符号和降部来定尺寸。不给遮罩时，绘制调用会自行检查墨迹是否放得下。

尺寸可以不同。保留的字形和两个替换都会跟随这个尺寸变化。字体和字重要保持一致。试着把标题里的动词移交到对应的 UI 控件上。如果离开的字母看起来会顶着动词拼出新词，就在基线上方或下方把**整个**离开的组遮掉。逐帧过一遍它最后六帧，读一读实际出现的字。横向移动可能让 “draw it” 一瞬间变成 “drawit”。

对重复出现的词，用 `("day", 0, 1)` 这样的元组把第一次出现接到第二次。子串匹配要显式处理。塑形后的字形要保持同样的视觉顺序。字母不得不交叉穿过时，就另选锚点，或在变化处剪开。想让动的东西更少，就保留[一个短短的短语](/studio/type-and-vfx#keep-the-letters-that-do-both-jobs)。

### 让压感改变一个词

绘图工具可以记录压感。在 “How hard did you press?” 这句话里，让笔刷最粗的一段对准 “hard” 一次新的按压显现。两侧的词恰好让出它多占的空间。变化全程问题都要保持可读。压感取自影片中的手势。再加一次独立的回弹，会让人以为手按了两次。

```python
import lettering as lt

question = kt.title(font, "How hard did you press?", size=94)
axes = {tag: (lo, base, hi) for tag, lo, base, hi in lt.font_report(font).axes}

def pressure(canvas, value):
    u = min(1., max(0., value))
    _, normal, high = axes.get("wght", (0, 0, 0))
    travel = min(540, high) - normal
    if travel > 32:
        style = dict(size=94, axes={"wght": normal + travel*u})
    else:
        style = dict(size=94 + 8*u)
    varied = kt.title(font, question.text, **style)
    rest, accent = g.emphasize(question, varied.select("hard"), pin=.5)
    canvas.drawPath(rest, black)
    canvas.drawPath(accent, blue)
```

用静态字体时，强调词会从基线向上略微变高。两个版本都用真实的轮廓和间距。`pin=0` 钉住词的左边缘；`1` 则让右边缘不动。对重复的词，把**原始**行中从零起的 `occurrence` 传给 `emphasize`。替换要从它自己完整的一行中选取。每个连字和附着符号都要保持成组。相邻字母相碰时，把整组都包进来。用实际裁剪检查最宽的一帧和最高的强调。

## 给一笔派上别的用场

字幕稿开始朗读时，文字光标可以变成播放按钮。左边缘保持不动。右边缘的中点变成尖端。最终的播放三角形要画成真正的路径，并落在开头的音节上。

```python
bar = [(910, 474), (924, 474), (924, 540), (924, 606), (910, 606)]
play = [(910, 474), (1024, 540), (910, 606)]
cursor = g.Morph(sk.Path().addPoly(bar, True), sk.Path().addPoly(play, True),
                 [(bar[0], play[0]), (bar[2], play[1]), (bar[4], play[2])])

def speak(canvas, p):
    canvas.drawPath(cursor.at(p), blue)
```

每条路径只用一条闭合轮廓。在屏幕像素上对齐拐角，并在每一处功能变化上加一对点，比如竖笔变成弧肩的地方。轮廓可以从任意位置开始，绕向也不限。默认的 `step=2` 以像素为单位采样。调小它可以细化曲线。每一对点都必须在 `tolerance=4` 内吸附到真实点上。首尾两帧**运动中的**画面和中间姿态都要检查。

不对称的运动，可以用 `cursor.pair.start` 的 x 或 y 分量让一部分变化延后，并给 `at` 提供逐顶点的相位。相邻延迟要足够接近，避免出现折叠。零和一两个端点就是原始路径。孔洞要单独配对；开口数量变化时，改用[覆盖绘制](/studio/graphic-tools#paint-moving-ink)。

### 让开口留在字母内部

草图上的一对环可以变成名字里的两个 “o”。先把连接笔画收回去。给两个环稍微错开的到达时间。在最后一帧运动画面上，每个环都还必须留有孔洞。下面是一个环变成 “book” 里第一个 “o” 的例子。

```python
title = kt.title(font, "book", size=144)
glyph = title.select("o", 0)
inside = sorted(g.outlines(glyph.path, resolve=True), key=lambda p: p.computeTightBounds().width())
assert len(inside) == 2  # A simple o, inner edge first
turns = [g.Morph(sk.Path().addCircle(960, 448, radius), edge, "extrema")
         for radius, edge in zip((32, 54), inside, strict=True)]

def ring(canvas, phase):
    ink = sk.Path()
    ink.setFillType(sk.PathFillType.kEvenOdd)
    for turn in turns:
        ink.addPath(turn.at(phase))
    canvas.drawPath(ink, black)
```

`outlines` 会按绘制顺序保留闭合子路径及其贝塞尔控制点。有些字体会用同一笔画出孔洞和它的外壁；另一些则让竖笔和字碗相互叠压。要可见填充的边缘就用 `resolve=True`。这会改变路径的数量与顺序，配对之前先把两组都检查一遍。在 Python 里配对时使用 `zip(..., strict=True)`，这样缺一个字腔都不会悄悄溜掉。按宽度排序在这里行得通，是因为一条轮廓完全落在另一条之内。`"extrema"` 对齐上、右、下、左四个极值点。有四个明确边界的圆润形状可以用它。尖锐或不规则的形状则要显式给出配对。

### 从一笔撑满画面

让一个引语展开到它的出处。在标点的墨迹**内部**取一块量好的区域。让这个标记贴着静止的句子不断长大，直到有空间可以切。让答案始终可见：在标记内部把它画成纸色，在标记外画成墨色。到第一个被完全覆盖的帧，就进入新场景继续。

```python
import lettering as lt

quote = kt.title(font, "“", size=230, center=(.27, .42))
patch = lt.ink_window(quote.path)
end = patch.cover(1920 + 8, 1080 + 8)

def open_quote(canvas, p):
    # p follows the speed of the mark, from zero to one.
    x, y = patch.center
    s = stage.zoom(1, end, p)
    dx, dy = stage.mix(x, 960, p), stage.mix(y, 540, p)
    path = sk.Path()
    quote.path.transform(sk.Matrix.MakeAll(
        s, 0, dx - x * s, 0, s, dy - y * s, 0, 0, 1
    ), path)
    canvas.drawPath(path, blue)
    return path
```

用返回的路径去裁剪第二种颜色或下一幅图。`lt.ink_window(path, aspect=16/9)` 会在可见填充中搜索，容许孔洞和分离的碎块，再把结果对照矢量做校验。想指定某一笔，就只传那个剪影。描边路径则用 `paint.getFillPath` 得到的填充轮廓。字母的中空部分用 `glyph.opening()` 取[字腔](/studio/tools#keep-type-sharp-through-a-camera-move)。多留一点边框，并在交付分辨率下检查接合处。纤细或繁复的画面可能需要 `resolution=768`。拟合出的框是轴对齐的。任何转弯都要在测量的那一刻之前完成。

## 协调一次穿越

让同一条边同时承担一次画面整体变化、一处局部形变和一个声音提示。这个例子里，一道窄窄的弧肩只在剪辑经过的位置把字母向前拉。其余墨迹都原地不动。

```python
line = kt.title(font, "Through the edit", size=102)
fold = g.Flex(line.path, step=3)
cut = g.Wipe((1920, 1080), [0, 23, 50, 74, 91], bleed=90)
cream = sk.Paint(AntiAlias=True, Color=0xFFFFF8E8)
hit = cut.arrival(*line.anchor())

def cross(canvas, p):
    edge = cut.at(p)
    path = fold.pull(edge, reach=90, shift=26)
    edge.paint(canvas, cream, black, path=path, before=black, after=cream)
```

横向移动时，按从上到下的顺序提供轮廓偏移。`axis="y"` 时按从左到右读。`reverse=True` 改变方向。轮廓形状要从主体出发来选。`bleed` 至少等于 `reach`，原始矢量才能在画面外复原。精细细节用更小的 `step`。位移要限制在 `reach` 的一半以内。

`arrival` 给出的是一个相位。带缓动的移动，要找到**缓动曲线**到达该值的位置。移动的词或变化的 `relief`，则要求 `edge.distance(x, y)` 的零点。带符号的距离沿移动方向计算。把 `edge.path()` 当作裁剪，可以显露一整幅合成；用 `edge.phase(x, y, before=20, after=60)` 则可以为局部响应定时。在编码后的影片里检查对比度和真实的瞬态。

## 绘制流动的墨迹

色彩习作用一道移动的前锋把词连起来。词与前锋都是单通道遮罩。两个样本相遇时没有生硬的接缝。

```python
def join(canvas, word_mask, front_mask, radius):
    wet = g.bleed(np.maximum(word_mask, front_mask), radius)
    g.cover(canvas, wet, blue, (188, 348, 1732, 732))
```

`bleed` 以**遮罩像素**为单位的半径把整个剪影圆化。细窄的笔画给太大半径，几帧之内就可能消失。把这当作文字被读完之后一次有意图的状态变化来用。从零起坡，再落回零。遮罩要留出清晰的边界，除非希望裁剪边缘向外延伸。

要**保住字母的完整**，就把对 `wet` 的赋值换成 `wet = g.bridge(word_mask, front_mask, radius)`。这样两个遮罩在接触之前各自独立，都保持原有的覆盖范围，只有靠近相遇处的区域可能增加墨迹。随着前锋逼近，“o” 的内孔仍可能被填满。用两幅对齐的 0–1 遮罩，形状完全一致。给两次局部覆盖检查多留些时间。在能用的最小裁剪范围内工作。

在实际的词和字体上比较两者。用一个短词、一款带基本拉丁字母可用于标注的字体，和一个全新的 PNG 路径。遮罩分辨率就取你之后做动画所用的分辨率。每个面板都是 1:1。

```sh
python "<S>/graphic_study.py" --font "fonts/Regular.ttf" --ink "close" --size 96 --radii 4 9 15 --sheet ink.png
```

看 i 上的点、e 的开口，以及靠得最近的一对竖笔。哪些需要保持可见？选出能达成连接的最小半径，再在运动帧上验证。在遮罩像素与输出像素之间换算时，2× 栅格要把遮罩半径乘以 2。

剪影需要对位时用 [InkFlow](/studio/type-and-vfx#let-one-stroke-open-into-letters)。用 `g.cover(canvas, coverage, paint, (x, y, x + width, y + height))` 从 `flow.at(progress)` 绘制覆盖。目标区域是 LTRB，即使源遮罩用的是 `(x, y, width, height)`。遮罩可以承载纯色或着色器。静止时要回到锐利的矢量。进行到一半时，字腔和字母间隙都要检查。词移动之后墨迹还在漂移的情况，试试[从字形绘制本身拖出一条尾迹](/studio/effects#leave-a-trail)。粗壮的形状或幅度极大的变化，则把对形状的直接裁切与完整变形比较一下。

## 围绕阅读内容重排一组元素

在一支搜索工具的发布影片里，结果可以围绕查询词重排，再在选中项接管时清场。从**同一次搜索的真实条目**开始。哪怕最后一个词还在落位，也要先把整行文字所需的空间预留出来。决定哪个条目必须保持可辨认。在加入纵深或运动模糊之前，先测试交叉穿越。

```python
import reflow

# Each image fits a 45 px radius throughout this passage.
available = np.ones((1080, 1920), bool)
available[419:661, 459:1461] = False
dest = reflow.sites(available, 22, radius=45, gap=21, seed=9)
starts = np.array([(x, y) for y in (135, 945) for x in range(160, 1761, 160)])
# Keep the selected image on the left. Other sites are interchangeable.
left = np.argmin(dest[:, 0])
order = reflow.assign(starts, dest, pins=[(0, left)])
route = reflow.Routes(starts, dest[order], protect=(485, 445, 1435, 635),
                      pad=59, rounding=80)
beats = 25 + np.arange(len(starts)) % 5 * 2

def collect(frame):
    return route.at(motion.sweep(frame, beats, 24, attack=.39))

def watch(frame):
    return reflow.encounters(collect(frame), collect(frame+1), 45, gap=4)
```

这些位置保持输入顺序。版式本身有意义时，请提供你自己实测的目标位置。**每一个**目标点的身份都已知时，可以跳过 `assign`。它可选的 `pins` 是从零起的索引对。它最小化直线移动的平方和。大集合按角色或区域拆成更小的批次。整段过程中使用同一份指派结果。

`sites` 和 `assign` 依赖 SciPy。白色遮罩给出画面可用的区域，黑色遮罩排除区域。可以试试取自场景的一个剪影。可选的 `origin` 把裁剪换算到输出坐标。半径要能框住画面在最偏转角度下的样子。单一半径或每项一个半径都行。尺寸不等的瓦片，要么在尺寸组内部分配，要么打乱之前就用最大的半径。

`Routes` 和 `encounters` 只需要 NumPy。保护矩形只留一个，`pad` 里要给条目本身、阴影和曝光留出余量。单独一条通道可以用更大的 `pad`。两端本来就必须避开这块区域。直线航线在可能时保持直线。太紧的端点会让转弯的余量变小。检查各转弯处方向的变化。在快门两侧采样 `collect`，得到用于[运动模糊](/studio/effects#passing-images)的移动量。

被保护的行保持无遮挡。条目之间仍可能互相**覆盖**。每次相遇都会报告 `pair`、该步内最接近的 `phase`，以及假定该步内直线移动时带符号的边缘 `clearance`（以像素计）。曲线上要采样得更细。有意安排的遮挡要维护好深度顺序。选定的图像被淹没时，就给抢位的到达重新计时，或改它的路径。用 [contacts](/studio/graphic-tools#check-a-moving-line) 核对真实墨迹。

## 检查一条移动的线

当多个名称、符号或路径需要彼此分开时，在每一帧和每个快门采样上，用**同一套输出坐标**检查它们。给 [contacts](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/graphic.py) 一个名称到填充 Skia 路径的映射。用描边画出的路线，传它的描边轮廓。标签周围的光晕如果占据了真实空间，也要算进去。

```python
def check(frame, park_name, river_name, route, route_paint):
    route_ink = sk.Path()
    route_paint.getFillPath(route, route_ink)
    hits = g.contacts({"park": park_name, "river": river_name, "walk": route_ink}, gap=5)
    if hits:
        print(frame, hits)
```

返回的一对意味着间隙内（含边界）存在前景像素。直接重叠用 `gap=0`。只检查本应分开的图层。有意的穿越要在合成结果上做可见性测试。任何被标记的帧都要在完整尺寸和手机宽度下查看。参见[对比度测试](/studio/type-and-vfx#protect-a-line-while-something-crosses-it)。

在**有意揭示**的过程中，采样每个必要组还剩多少没被盖住。检查是否对一个已经能读的词又咬了一口。比如两个圆形图片窗口分开时，直边裁剪的缓动收得太早，可能让首尾字母又被盖住两帧。

```python
def check_reveal(word_at, foreground_at, start, stop):
    times = np.arange(start, stop, .25)
    visible = np.array([g.visibility(word_at(t), foreground_at(t)) for t in times])
    loss = np.maximum.accumulate(visible) - visible
    i = loss.argmax()
    return float(times[i]), float(loss[i]), float(visible[-1])
```

用一个覆盖整个揭示过程的非空区间，并在计划离场之前结束。`word_at` 返回填充后的墨迹。`foreground_at` 提供同坐标系下的一条或多条**不透明**路径，包括它们真实的裁剪。损失为零也可能意味着这个词从未变得可见，最后一个值也要看。细节重要时按字母逐个重复。亚像素的变化和有意中断的阅读需要人来判断。在最终合成上检查模糊和对比度。

在一部已有的影片上，[测量一行文字内部及周边的变化](/studio/tools#read-every-other-frame)。找一对帧，让大部分移动发生在文字之外，看看观众还在读什么。再研究一对文字本身发生变化的帧：那一帧里，视觉上是靠什么把含义传递过去的？

### 比较一个剪辑点的两侧

两个镜头要无缝衔接时，在编码之前按最终分辨率把**两者在转场瞬间**各画一遍。分隔线上 8 像素的跳动，可能藏在一个不错的质心匹配里，又在小幅样张里消失不见。接缝本应不可见时就比较整帧，或者只比较共享的那个元素。光照、亚像素起点和采样时刻都要一致。周围画面本应不同时，就在预定匹配处选一个区域。

```python
def inspect_match(left, right, cut, rect, path):
    return g.seam(left(cut), right(cut), region=rect, tolerance=8, proof=path)
```

传入的函数要返回不透明 RGB8 图像或 8 位覆盖遮罩。`rect` 是像素裁剪 `(left, top, right, bottom)`，右、下为开区间；传 `None` 则表示整幅画面。PNG 路径要新给，或传 `None`。样张会展示两个裁剪区域，以及放大到四倍强度的绝对差值。`changed` 是超出容差的像素数，`bounds` 是它们在输出中的位置，`max` 是最大的通道差。分别栅格化的曲线在边缘覆盖上常有小差异。在完全相同的底版上从零容差开始。差异要在完整尺寸下判断。

就算匹配完美，速度上也可能有一顿。用 `stage.handoff` 检查投影出的关键点，然后把前后几帧连起来播放。颜色是有意变化的，就用不透明度遮罩检查形状。颜色要在完整合成上检查。
