---
title: "运动剪辑的特效"
---

# 运动剪辑的特效

从两张有用的画面开始。画出介于两者之间的那一帧。哪一部分只可能来自这个产品？让那部分保持可辨认。果断改变周围的尺度、密度、深度或材质。选择仍然能让观众把两个状态联系起来的最快转移方式。

## 为动势而剪

**给开头两秒一个微型故事**。观众看到具体的素材、一次介入，然后是一个不同的状态。其中一张画面可以承载名字。在空旷背景上放一句铺垫代价很高。试着从动作进行到一半时开场。使用一个清晰的主体，并为下一张画面留出路径。

**把繁忙段与安静段一起规划**。把文案念一遍。在每个新想法处做一个标记。在相邻标记之间，画出眼睛无需重读就能跟上的*额外*视觉事件。一个短语可能需要 1.2–1.8 秒。剪辑可以在它下面交付三个有因果关系的变更。对于一段快节奏内容，试着让一次抵达落在 0.25 秒内，0.25–0.55 秒后一次变化，0.8–1.4 秒内一次完整构图变更，然后留一个更长的兑现。给真正难读的内容更多时间。模式一旦变得可预测就打破它。

**改变变化的幅度**。一个有效的序列可能包含一次极小的墨迹变化、一个占满整个画面的边缘、在固定位置上几个紧凑排列的选择，以及对一个意外结果的干净停驻。让满幅运动与精确细节交替出现。静止面板内部持续的小幅运动仍然会显得慢。当观众已经知道目的地时，一个剪辑点可以取代一秒的移动。

**构建一个原创序列**。从下文中选择互补的操作。针对创作简报设计一个核心变换，让其他特效为它做铺垫、收尾，或在稍后回应它。使用真实的照片、标记、便签、数字、材质、图表或选区作为输入。保留产品的排印与界面。一串互不相关的特效很容易被认出来。

## 选择一个运动

这些时序来自以原始节奏逐帧查看动态图形的过程。它们是在 60 fps 下的试验。按秒进行缩放。如果项目需要，也可以在另一个渲染器中做同样的决策。

| 任务 | 可尝试的运动 | 工具 |
| --- | --- | --- |
| 连接同一事物的两个视图 | 对齐一个内部细节。用 6–8 帧收起旧视图。在最粗的网格上切换剪辑。再用接下来的 8–12 帧找回细节。 | [分辨率剪辑](/studio/effects#resolution-cut) |
| 让一个动作长成一整个场景 | 用真实选区来整顿一条破碎的边缘。让一个点缀恰好跑在它前面。趁它的边缘还在离开时安顿好目的地。 | [推进遮罩](/studio/effects#advancing-matte) |
| 让内容接管一行文字 | 用大约 10 帧张开一段有度量的间隙。切到已经位于其中的新条目。趁条目保持清晰时迅速把两侧撑开。 | [开一道缝](/studio/effects#open-a-seam) |
| 在快速连续中处理多个变更 | 让相关的列或行错开几帧启动。以最大模糊移动最长距离。让它们在 16–30 帧内抵达新位置。 | [移动条带](/studio/effects#moving-bands) |
| 表明同一素材被再次使用 | 从一条轮廓释放真实的墨迹。把它带过一小段距离。在 18–30 帧内精确聚合成新形状。 | [墨迹转移](/studio/effects#ink-transfer) |
| 不移动整句话就加上强调 | 以接近最终的尺寸抵达。用 6–12 帧化解一次小幅偏移与局部柔化。让下一组在上一组完全落定之前就开始。 | [焦点](/studio/effects#focus) |
| 在单一想法下呈现多样性 | 让真实例子加速掠过一段受保护阅读的边缘，每 5–12 帧一个。在选择处打断这股流动。 | [掠过的图像](/studio/effects#passing-images) |
| 让一个小事件传播开去 | 用 3–5 帧为一条真实轮廓充电。在接触的一刻启动响应。让光在 10–18 帧间衰减，同时响应继续。 | [接触时的光](/studio/effects#light-on-contact) |
| 让一种新颜色穿过一个词 | 在字母上保持它的边缘连续，同时让边缘以外碎裂成印刷网点。 | [在文字上守住边缘](/studio/effects#hold-the-edge-on-type) |

### 运行工具箱

这个独立的[合成器](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/fx.py)接受相互匹配的 NumPy `uint8` RGB 或**预乘**（premultiplied）RGBA 裁剪块。遮罩以 [0,1] 中的二维 float 覆盖度提供。使用留有移动与模糊余量的紧凑裁剪。任一侧的停驻会得到精确的源像素。静止状态使用未经修改的字母与 logo。在扭曲图像**之后**再添加固定控件或文字。以下示例假设从该技能的 `scripts` 文件夹执行 `import fx`。每个镜头只需构建一次可复用的对象。

用 NumPy 与 OpenCV（例如 `opencv-python-headless`）[生成一个本地特效播放器](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/fx_preview.py)或一份缩略印样。加上 FFmpeg 即可输出无声 MP4。使用新的路径。每个操作获得 60 fps 下的 96 帧。较长的停驻有助于比较帧。成片时请自行决定时序，并把测试底板换成产品的素材。

在浏览器中打开 `moves.html`。按 1–9 选择一个操作，空格暂停，方向键逐帧，或按 Shift 加方向键一次移动六帧。时间轴下方的按钮可跳到三个有用的时刻。暂停时当前帧会保留在地址里，例如 `#halftone/43`。这份 HTML 把所有帧打包为 WebP 图集，每个姿态最宽 640 像素。想要更小的文件可用 `--width 320`，或用 `--case transfer` 只预览一个操作。

```sh
python "<S>/fx_preview.py" --html moves.html
python "<S>/fx_preview.py" --sheet operations.png
python "<S>/fx_preview.py" --movie operations.mp4 --width 960
python "<S>/fx_preview.py" --case transfer --movie one.mp4
```

### 分辨率剪辑

一段蒙太奇可以变成单一图像，而不必把两幅画面溶解在一起。登记观众关心的那个细节，并把网格原点固定在那里。在第 7 帧同时切换画面与声音质感。不要把剪辑点两侧的采样混在一起。若是一个小选区在单幅图像上移动，请使用[一次局部像素处理](/studio/type-and-vfx#a-different-job-for-each-effect)。

```python
# i is the output frame relative to the beginning of the change.
plate = fx.coarse_cut(old, new, i / 17, origin=(cx, cy), cell=48, peak=7/17)
```

### 推进遮罩

一个小矩阵可以变成一幅图像，再变回某个选中的值。从真实形状开始。来自产品的数值场可以替代剪影。使用 `fx.Front(order)`，其中较小的值先走。使用一条短边。任何点缀色都保持在真实色板内。

```python
front = fx.Front.from_mask(selection, cell=13, jitter=.065, seed=7)
plate = front.cut(old, new, t, softness=.025, width=.055, ink=accent_plate)
# To protect pixels outside the operation, restore the original there.
plate = fx.matte(old, plate, editable_region)
```

### 在文字上守住边缘

颜色变化的边缘可以在空白处碎裂成印刷网点。在它穿过字形绘制的地方，保持一条干净的边界。准备两个对齐的画面，上面的**同一套文字**使用相反的颜色，然后把同一个场同时作用在文字和它的周围。

```python
# Once per shot. Protect the whole vertical reach of the moving text.
y, x = np.indices((height, width), dtype=np.float32)
order = x / width + .06 * np.sin(y * 6 / height)
print_edge = fx.Halftone(order, cell=12, spread=.14)
read = np.clip((.31 - abs(y / height - .5)) / .12, 0, 1)
# At each sample. t runs from zero to one.
coverage = print_edge.at(t, protect=read)
plate = fx.matte(dark_on_light, light_on_dark, coverage)
```

保护值为 1 时保留原始边缘。那里的颜色仍然会变化。值为 0 时网点自由生长。`cell` 设定以像素为单位的间距。`spread` 控制一个网点填满自己格子所需的时间，相对于该场的时间范围。在手机上检查最细的笔画，并在编码后留意摩尔纹。[预览这个动作](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/fx_preview.py)，用 `--case halftone`。

### 开一道缝

对于一行文字，先[预留一个真实的槽位](/studio/tools#exchange-a-word-and-an-image-at-native-scale)。周围的词先开始移动。在一个剪辑点上更换该槽位的内容。让图形作品本身张开，露出同一主体的一个大视图。让第一个露出的细节对准旧位置。新图像保持套准。想要精确的机械接合，就把 bend 调低。

```python
plate = fx.split(artwork, inside, t, pivot=.46, axis="x", bend=.32, roll=.25)
```

### 移动条带

沿着有度量的边缘剪切。一张图表、一份缩略印样或一条帧带可以驱动自己的替换。给被选中的区域一点领先量。剪辑列表保存的是**内部**边界，以像素计。`axis="x"` 时使用水平移动的水平行。`axis="y"` 时使用垂直移动的垂直列。一声轻柔的切割声可以桥接多次撞击。

```python
plate = fx.bands(old, new, t, cuts=[row1_y, row2_y, row3_y],
                 order=[.45, 0, .35, 1], lag=.43, blur=24, direction=-1)
```

### 墨迹转移

使用相互匹配、带留白的 alpha 裁剪块。开始之前先匹配尺度与视觉重量。根据新素材需要移动的方向来设定轨迹。飞行途中形状可能有几帧读不出来。避免长时间出现无法辨认的点。用 `move.points(t)` 发射你自己的微小笔画或方块。让点避开相邻的文案。

```python
move = fx.Transfer(alpha_a, alpha_b, count=4400, bend=(32, -24),
                   spread=6, stagger=.24, seed=2)
plate = fx.matte(ground, foreground, move.at(t, sigma=1.35))
```

### 留下拖尾

选择这个动作的一个物理后果。一个被拖动的词可以在真实笔画后面留下细长的条纹。一个耳语的音节可能在归于寂静时掉落一点墨迹。保持已落定的标题清晰。分离出一个带留白的裁剪块，并在整个镜头中复用同一批采样。

```python
import numpy as np
import fx

def weather(alpha):
    # alpha is a padded, local 0..1 mask. Set this up once.
    random = np.random.default_rng(128)
    lengths = 6 + 86 * random.random(alpha.shape[0])**3
    behind = fx.wake(alpha, lengths, direction=1)
    xy = fx.ink_points(alpha, 4000, seed=3)
    drift = random.uniform([-10, -52], [10, -4], xy.shape)

    def lift(t):
        grains = fx.deposit(xy + t*drift, alpha.shape, weight=4*t*(1-t))
        return 1 - np.exp(-grains)

    return np.maximum(behind - alpha, 0), lift
```

`wake` 对每一行使用一个距离，以像素计，表示衰减到 1/e 的行程。单个距离也可以。向右移动时拖尾在左侧。向上运动时设置 `axis="y", direction=-1`，并对每一列使用一个距离。跟随移动的轮廓，并随着速度下降把效果减弱。

`ink_points` 返回小数像素索引 (x, y)。左上像素的中心是 (0, 0)。`deposit` 把它们分布到一个 (height, width) 裁剪块的相邻像素上。重叠可以超过 1。示例把该密度压缩成覆盖度。使用一个非负权重，或每个点一个权重。为漂移留出空间，包括任何模糊。彩色墨迹用 [graphic.cover](/studio/graphic-tools#paint-moving-ink)，两块图像画面用 `fx.matte`。在压缩预览中检查闪烁与丢失的细节。

### 焦点

对于一个新的词组，先把它的最终位置交给排版。让成组的墨迹沿既定基线进入。保持这一行的其余部分清晰。对于较大的深度变化，让选区上的焦点转移在更近的东西移出画面时完成。让进入的图层在它的起始帧之前不存在。零值时它已经可见。当一段文字穿过另一个元素时，[检查真实墨迹](/studio/type-and-vfx#protect-a-line-while-something-crosses-it)。

```python
if frame >= arrival:
    patch = fx.rack(padded_rgba, (frame-arrival)/11, shift=(16, 0), sigma=5)
    plate = fx.over(plate, patch, (left, top))
```

### 掠过的图像

使用真实内容。让两组图像沿不同的路径、在不同的深度上行进。第一组可以加速，另一组刹车。在短语边界处改变速度。一个锚定的词可以保持几乎完全静止。从移动的选区直接切到同一幅完整图像。`stamp` 期望居中的预乘瓦片。让像素位移发生在**一帧**之内。由远及近绘制，并检查最小的投影间隙。

```python
x, y = path(frame)
dx, dy = path(frame + .5) - path(frame - .5)  # path returns a NumPy pair
plate = fx.stamp(plate, tile, (x, y), scale=.84, angle=-4, travel=(dx, dy),
                 shutter=.42, sigma=1.3)
```

### 接触时的光

把光放在两种材质相触的地方。一条从主体画出的边缘可以照亮附近的表面。在不透明的 sRGB 画面上使用 `spill`。它从遮罩出发，在线性光中扩散能量。给第一个激活状态单独一次曝光，让光无法遮蔽它。把发光体完全淡出，再把最后一帧与干净的 UI 比较。

```python
coverage, rim = front.at(t, width=.06)
plate = fx.matte(old, new, coverage)
plate = fx.spill(plate, rim * silhouette, (91, 158, 255), radius=42, gain=.8)
```

## 复查薄弱秒段

```sh
python "<S>/tempo.py" proof.mp4 --out pace.json --tail 1.2
```

[节奏检查](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/tempo.py)使用呈现时间戳，每 100 ms 采样一次 192 像素的预览。它比较相隔 200 ms 的帧。任一通道变化超过 16 个码值的像素即计入。报告的中位数描述的是画面面积，不是剪辑次数。`--tail` 排除指定的结尾停驻。`--window` 设定建议复查段落的长度。JSON 中包含帧号以及中央半宽、半高的区域。

把最弱的两个窗口与最强的一个并排快速观看。找出观众已经看懂这个镜头的位置。在那里剪，把下一个事件压在读取之下启动，或者展示第二个后果。保留有意的停顿。连续几秒都是同一结构、只有计时器、光标或微小局部编辑的画面，值得换一个新构图。也请在无声状态下测试快节奏段落。如果文字变得难以跟上，就缩短句子或给它一个固定位置。横摇、噪点或脉动的背景会夸大运动却不增加信息。检查任何闪烁或反复出现的高对比反转。这个度量只是剪辑辅助，永远不是质量目标。
