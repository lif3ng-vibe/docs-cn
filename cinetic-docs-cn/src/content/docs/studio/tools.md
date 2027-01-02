---
title: "常用命令"
---

# 常用命令

以下命令都在影片项目中运行。把本技能 `scripts` 目录的绝对路径代入 `<S>`。路径中包含空格时请加引号。本地音频索引、网格与复查只需 Python 3.10+、带 libx264 的 FFmpeg 与 ffprobe。测量时序与可选渲染器、混音器需要 NumPy。请使用项目环境。技能本身无需安装任何东西。

想做图形影片，先读[字形绘制（lettering）中的故事](/studio/motion-design)。[八秒习作](/studio/motion-design#watch-a-complete-example)用到 NumPy、skia-python 与 uharfbuzz。[特效与节奏工具](/studio/effects)在合成器与预览中要用 NumPy 与 OpenCV。节奏检查用到 NumPy、FFmpeg 与 ffprobe。

直达入口：[源帧](/studio/tools#read-every-other-frame)、[试听](/studio/tools#listen-against-one-picture)、[相机](/studio/tools#keep-the-camera-and-event-in-agreement)、[字形绘制](/studio/tools#keep-type-sharp-through-a-camera-move)、[渲染](/studio/tools#render-and-mix)、[画布导出](/studio/tools#export-a-canvas-by-frame)、[脚本](/studio/tools#read-the-script-on-its-own)、[转场示例](/studio/tools#choreograph-a-line-and-a-change-of-shape)或[比较](/studio/tools#compare-two-moments)。

## 找到配乐与合适的录音版本

从项目中已获授权的文件或一段原创录音起步。面对新的创作简报，`suggest` 会在离线状态下检索[18 位音乐人或乐团的 70 段音乐选段与 57 个声音来源](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/references/catalog.json)。每条结果都附带一个剪辑思路和公开来源页。把至少两段音乐气质迥异的候选放到同一段运动镜头上试听。比较它们的休止、起音的质感与收尾的力度。确认这份录音当前的授权条款，并把原始文件与授权记录保存在工作项目中。

要比较两到八份本地录音，在按下文导入 `stage as st` 之后，调用 `st.audition([("audio/a.wav", 9.5), ("audio/b.wav", 24.0)], "work/compare.wav", seconds=8)`。每一对参数是来源与起始秒数。选好起点，让主重音落在样片同一帧上。生成的私有 48 kHz 立体声 WAV 中是等长摘录，彼此间隔半秒。每段摘录都经过恒定增益、短促的边缘淡入淡出和统一响度目标处理。只要有一段需要额外的峰值余量，所有摘录的目标都会下调。返回列表包含每段摘录起点 `at_s`、测得的电平与增益。回放请自行核听。比较产物不要放进任何共享发布包。

用 `--match` 要求命中全部搜索词。`--prefer` 接收一组以空格分隔的期望标签，命中越多的候选排名越靠前。配合 `--shortlist` 时，最佳匹配领跑，其后依次考量标签契合度、不同音乐人与不同配器。请以相同感知响度，把真实录音放到同几秒动效上试听。

对于系列作品，对每份本地 UTF-8 署名表或声音库使用一次 `--used`。它会跳过该文件中链接的来源页，且从不主动追踪链接。这能帮第二个智能体避免复用一份换了曲目名出现的录音。一张共享专辑页或流派页可以排除多首曲目；镜像页、不同 URL 或缺少来源链接的署名则可能漏掉一首。`--avoid` 对每个额外的曲名或音乐人使用一次，写全名。最后请并排核对所选曲目及其署名。

[Loyalty Freak Music](https://loyaltyfreakmusic.com/) 的部分条目链接到专辑。请找到所指曲目，并确认随该发布版本提供的许可协议。[BigSoundBank](https://bigsoundbank.com/licenses.html) 请使用录音页上的作者署名。一份合集可能包含多位录音者的作品。

示例使用本地文件名。请替换为你的录音、署名与实测时间。对 CC BY 曲目，请写明曲目名、音乐人、原始链接与许可链接，并描述所做剪辑。

```text
python <S>/sound.py suggest music --prefer "live chamber expressive counterpoint" --shortlist 4
python <S>/sound.py suggest music --prefer "harp winds cinematic" --shortlist 4
python <S>/sound.py suggest fx --prefer "bristle grain wet" --shortlist 3
python <S>/sound.py suggest music --match "synth pulse"
python <S>/sound.py suggest music --avoid "Origami" --avoid "Cold Funk" --shortlist 4
python <S>/sound.py suggest music --match "breakbeat" --shortlist 2
python <S>/sound.py suggest music --prefer "plucked mechanical" --used earlier/credits.md --shortlist 3
python <S>/sound.py suggest fx --prefer "air bird fabric" --shortlist 3
python <S>/sound.py suggest music --match "guitar brass"
python <S>/sound.py suggest music "So Good"
python <S>/sound.py suggest fx --match paper
python <S>/sound.py suggest fx --match mechanical --shortlist 3
python <S>/rhythm.py audio/score.mp3 --bpm 117 --out score
python <S>/rhythm.py audio/latch.wav --fx --frame 360
python <S>/sound.py add music theme --file audio/score.mp3 --credit "Track and artist" --terms "License and link" --source "https://example.org/track" --bpm 117 --zero .08 --tags "pulse"
python <S>/sound.py add fx latch --file audio/latch.wav --credit "Recording and creator" --terms "Recorded for this film" --hit 96 --tags "metal click"
python <S>/sound.py list fx --match click
python <S>/sound.py grid music theme --fps 60 --start .08 --seconds 40
python <S>/sound.py grid fx latch --frame 360
python <S>/sound.py verify music
python <S>/sound.py credits music theme --edits "Excerpt edited to picture, faded and mixed with sound effects."
```

`audio/library.json` 处的本地索引会保留既有条目。自由时序可省略速度与节拍。`--zero` 用秒，`--hit` 用毫秒。用 `--library` 选择另一个项目索引。`credits` 先复核 SHA-256，然后只打印你的公开署名、可选来源页、条款与剪辑说明。私密细节与带签名的 URL 不要写进这些字段。只收录剪辑中实际用到的版本。对 [Scott Buckley](https://www.scottbuckley.com.au/library/using-this-music/) 与 [Kevin MacLeod](https://incompetech.com/music/royalty-free/licenses/)，请使用对应的署名格式，附来源与许可链接，并在公开影片描述中说明改动。每个投放渠道都要重新确认权利。

`rhythm.py` 可用于任何可解码的本地摘录。可选的 `--start` 是以**源素材秒数**计的入点。用 `--seconds` 限制分析时长。`--zero` 在源素材秒数上标记一个已确认的节拍，即便分析的是靠后的摘录。省略 `--bpm` 可得到多个速度候选。`map.svg` 与 `timing.csv` 把源素材的时序与剪辑时间、帧号、附近起音偏移、电平及相对低频区分开。把实际乐句与网格对照。一个强势的竞争相位往往意味着反拍。数一数半速与倍速的可能。不要把自由演奏硬套到不准确的节拍上。

音效方面，所选声音的第一声可闻起音可能既不同于开头的静音，也不同于最大峰值。一段单一的齿轮录音可以同时包含 11 ms 附近的一声轻响和 96 ms 附近更重的锁扣声。选出与画面匹配的那个。保留能让这次冲击可信的引导段。若动作发生在开头，负值意味着剪掉相应的头部。用 `--start` 与 `--seconds` 从多个动作中隔离出一个。报告的时间只是候选值。移动的气流音效往往在其主体峰值处效果最好。

## 用录音驱动一段小动效

次级动效请使用[单次加载与阻尼响应](/studio/type-and-vfx#let-a-sound-move-one-part)。先从一条分轨（stem）开始。`rhythm.decode(path, rate=48000, stereo=True)` 在立体声时保留两个声道，单声道时保留一个。`rhythm.pressure(samples, (low_hz, high_hz))` 接收 48 kHz 浮点 PCM，在变换后对两声道功率取平均，再把该频段的 RMS 从 `floor_db` 到 `top_db`（默认 −50 到 −20 dBFS）映射到 0–1。阈值请靠耳朵，并结合最响与最轻的目标事件来定。这里测量的是录音中的一个频段，不是房间里的校准声压。

把 `start` 设为第一个样本的剪辑时间。传给 `.at(seconds)` 的时间可以是单个快门时刻，也可以是任意顺序的数组。尾随的 Hann 窗（`window_ms=30`）会带来约半个窗宽的延迟。更长的窗能更好地区分相近的音高。频段内要留出若干个频率 bin，彼此间隔 1000 / window_ms Hz。起音与释放时间常数是 `attack_ms=4` 与 `release_ms=55`。主接触点请使用实际起音。这种滞后的响应刻画的是材质在撞击之后的运动。

`.flex(hz=6.5, damping=.62)` 返回一个同一时间单位的采样器。它以每秒 400 个样本求解受驱线性振荡器对分段线性载荷的响应。阻尼小于 1 时会余振；等于 1 时返回临界阻尼。输出带符号，可能过冲。固有频率请明显低于影片帧率的一半，并在实际快门下测试。经过时间拉伸的录音需要重新测量。

## 对照画面试听

快速初选可用上文提到的 `st.audition`。完整混音请使用 `listen.py`，需要 NumPy 与带 `ebur128` 滤镜的 FFmpeg。只处理本地文件。在每个新输出目录中，用支持相应媒体格式的浏览器打开 `index.html`。`guide.json` 保存测量数据与记录下来的名称。

```text
python <S>/listen.py master.mp4 --cues points.json --out work/guide
python <S>/listen.py master.mp4 --effects effects.wav --cues points.json --out work/foley
python <S>/listen.py mixes/piano.wav mixes/strings.wav --compare --picture cut.mp4 --cues points.json --out work/choices
python <S>/listen.py mixes/final.wav --compare --speaker --fps 60 --out work/translation
```

试听指南（guide）就地链接到原始文件，请把它们与指南放在同一块磁盘上。它接受一个或多个本地影片或录音。要比较已对齐的版本，用 `--compare` 加最多八个时长、剪辑与起点一致的输入。加 `--picture` 可指定一个从零开始的本地 H.264 恒定码率剪辑，其画面会取代各版本自带的画面。原始媒体不会被改动。私有比较副本保存实际录音，以及（如提供）画面的一份拷贝。这些文件不要进入公开发布。

- 要在上下文中听到某个声音，请从零时刻导出一条全长的立体声 PCM 特效分轨，其自动化、处理与总增益都与完整混音一致。保留音乐产生的任何侧链响应。编码前先用原始混音核对分轨求和。配合 `--effects`，按相同顺序为每部 H.264 影片提供一个这样的文件。指南会为每条分轨生成一个私有 MP4：拷贝画面，并把分轨以 AAC 编码，增益不变。它会按帧核对时长。波形与电平表跟随所选版本。循环最重要的动作，按 **S** 在 **Full mix** 与 **Effects only** 之间同步切换。这些副本请保持私密。
- 想要最佳效果，请准备已对齐的 48 kHz WAV 混音。工具支持 0.4 到 300 秒的单声道与立体声。它读取影片的帧率，并为音频时间线使用 `--fps`（默认 60）。试听指南依赖浏览器原生回放。比较模式下工具输出 48 kHz 立体声 WAV，带画面时输出带 AAC 的 MP4。每个版本上相机运动都从同一帧开始。
- 每个参与比较的版本只加一个恒定增益。若有版本需要峰值余量，公共响度会从 `--target`（默认 −18 LUFS）向下调整。工具在编码后测量副本。响度归一只为试听服务。先用耳朵切换，再用 **Reveal recording** 查看名称、原始测量电平与增益。字母按输入顺序排列。切换版本会在同一时间戳重新打开媒体，解码时可能短暂停顿。
- `--speaker` 为每个版本额外生成一个单独校准电平的版本。声道被平均并在 280 Hz 与 6.4 kHz 处滤波。留意丢失的音高、相位抵消、单薄的冲击、刺耳的起音与中频互抢。这项粗测无法模拟特定手机的扬声器、房间、编码器或回放电平。有设备时也请在真机上检查。
- 配合 `--cues` 使用来自剪辑的动作列表。最小列表形如 `[{"frame": 149, "action": "First strike", "note": "Hear the room after the last tick.", "before": 1.2, "after": 2.4}]`。帧号从零起算，时间以秒计。note、引导段与尾段均可省略。引导段默认 1.4 秒，尾段默认 2.4 秒。标记请选在最重要的乐句上。该列表作用于每一个条目，因此帧号要落在最短条目范围内。
- 选中一个提示点即可听到其引导段。**Loop cue** 重复该窗口。空格播放或暂停，方括号键切换版本，L 循环，M 静音。方向键按秒移动，逗号或句号在暂停时逐帧步进画面。要精确请使用帧检查或采样检查工具。浏览器的循环与跳转存在调度误差。
- 波形显示压缩后的采样峰值，180 Hz 以下的相对频谱能量以蓝色、2.5 kHz 以上以暖色标出。打开 **Mix & controls** 可读取整体响度、真实峰值，以及在忽略安静区域的前提下、折叠为单声道时相对平均声道功率的最差 100 ms 跌落。宽广的录音可能显示较大跌落。在该时刻试听，检查是否有重要元素消失。提高任何部分之前，先核对原始混音。

使用现场演奏录音时，请按演奏者、乐章与来源定位。对 [Musopen 的合集](https://archive.org/details/musopen-lossless-dvd)，要核实具体文件，包括乐章与乐团。[Open Goldberg Variations](https://archive.org/details/OpenGoldbergVariations) 是一份特定录音。在 [Freesound](https://freesound.org/) 上，请查看该条目自身的许可，只使用该条目允许使用的音频。部分下载需要账号。即便署名出于自愿，也要写下所做的任何剪辑。

## 让相机与事件保持一致

在项目脚本中导入 `stage.py`。相机辅助函数使用像素与弧度。每个 pose 都把局部坐标映射进其父级。在图形 API 中，按平移、旋转、缩放的顺序作用于绘图上下文，使点先遇到缩放。实际绘制请优先使用向量或项目自带相机。

```python
import sys
sys.path.insert(0, "<S>")
import stage as st

press = st.frame(12, bpm=117, fps=60)
def camera(t):
    p = st.travel(t, .8, 1.57)
    z = st.zoom(1, 4, p)
    screen = st.arc(p, (1270,680), (1000,690), (960,540))
    return st.Pose.focus((1270,680), screen, z)

# Anchor a carried label, point or mask to the same selection.
world = camera(1.2)
tip_xy = world.point((1270,680))
handle = world.child(st.Pose(x=1260, y=672, angle=.09))
moved = camera(1.4)
local_in_new_parent = moved.inverse().child(handle)
# moved.child(local_in_new_parent) still describes the same world pose.
```

用 `Pose.match(a,b,c,d)` 把局部线段 a–b 映射到屏幕线段 c–d，供剪辑使用。`track(t, [(0,0,0), (.7,550,340), (1.4,730,0)])` 给出一个以每秒 340 像素经过 550 像素处的位置。检查曲线是否过冲。`arrive`、`settle`、`travel`、`zoom` 与 `arc` 接受归一化进度或显式时间，具体见各自签名。

对于点更多的轮廓，`Pose.fit(local,screen)` 用最小二乘求出平移、旋转与等比缩放。使用的点要一一对应且顺序相同。交换瞬间也要检查运动。位置完全吻合也可能掩盖一次骤停。

```python
# A 300 × 122 selection becomes an illustration authored at half size.
rect = (1120, 612, 1420, 734)
tile = (0, 0, 150, 61)
cut = 1.2
def outgoing(t):
    return camera(t).corners(rect)

pose = st.Pose.fit(st.Pose().corners(tile), outgoing(cut))
local = camera(cut).inverse().child(pose)
def incoming(t):
    return camera(t).child(local).corners(tile)

gap = st.handoff(outgoing, incoming, cut)
assert gap["max_px"] < .01
print(gap["max_velocity_change"])  # pixels per frame at the fastest mismatch
```

3D 场景请把每台真实相机投影出的点交给 `handoff`。两侧要在以秒计的同一时刻求值。用 `point` 与 `velocity_point` 定位问题帧，索引从零开始。估计使用了两侧各两帧相邻帧。把结果与局部速度、加速度和特征尺寸对照。在弹跳处改变方向是合理的。

### 为移动的剪影留出间距

同样的中心间距，可能让两个宽形状互相拥挤，又在两个窄形状之间留下空洞。每条轮廓都要经过当前相机投影。以像素测量可见的左右边缘。排除内边距与柔和阴影。即便粗略路径相交，也要保持主体应有的先后顺序。

```python
import stage as st

edges = [(180, 312), (306, 482), (616, 725)]
limits = (80, 880)
during = st.row_offsets(edges, 24, limits=limits)
rest = st.row_offsets(edges, 24, center=480, limits=limits)
blend = st.travel(31, 25, 40)
dx = [st.mix(a, b, blend) for a, b in zip(during, rest)]
placed = [(left+x, right+x) for (left, right), x in zip(edges, dx)]
assert all(b[0]-a[1] >= 24-1e-6 for a, b in zip(placed, placed[1:]))
```

每个结果都是对应主体在**屏幕像素上的平移量**。不传 `center` 时，间距已经足够的邻居可以继续各自的运动。求解器在最小间距与可选限制的约束下，把平移量的平方和降到最低。传入 `center` 时，它会以精确、相等的间距把这一行排紧。两种解都保持宽度不变。在同一组边缘上计算时，两者在 0 到 1 区间内的混合仍保持最小间距。

每个采样点都要用新的投影计算两个目标。把上一帧修正后的位置当作输入会造成漂移。垂直移动请改用上下边缘。3D 渲染器可以在绘制主体及其阴影前，把每个修正后的位置按原深度反投影。任何透视变化之后都要重新测量。无法满足的排布会抛出 `ValueError`。请重新构图，或减少画面中的对象。有意的交叉要单独规划，配好各自的深度顺序与进出场。

## 让文字在镜头运动中保持锐利

Python 矢量场景中，可选的 `lettering.py` 需要 `skia-python` 与 `uharfbuzz`。请使用带有实际字重与字符覆盖面的本地 sans TTF 或 OTF。每个水平文段作为一个整体整形。把得到的轮廓放进与其表面相同的变换内。多文种、双向段落、字体回退或彩色字体请使用完整的排版引擎。

在第一份分镜之前先做一次文字检查。每次比较都要选一个新的 PNG 路径。

```sh
python <S>/lettering.py --specimen type.png --text "Hi 04:25 AV gq" fonts/Regular.ttf fonts/UI.ttf
```

各行按终端列表排列。蓝色表示 sans 信号，橙色需要目检。被标记为 x 的字体会从印样中剔除，命令以非零值退出且 `shape` 抛出异常。检查依据是内嵌的家族名、[OS/2 family class](https://learn.microsoft.com/en-us/typography/opentype/spec/ibmfc) 与 [PANOSE](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-doc/6063ca18-7f12-41bf-9e6b-eaaecdc315a0)。字体元数据可能错误或不完整。每个样本都要检查，尤其是罗马体大写字母、标点、数字 1，以及代码或 UI 中的任何替换。用实际文案再跑一遍。记录家族、文件、许可、所选轴与目检结论。其他渲染器中的最终像素也要检查。

**新文案**。要把一条短字幕放到画面干净的区域，请使用经过测量的 regular 字重。`size` 是以 1080 px 短边为基准的名义字号。`y` 是以高度比例表示的垂直中心。该辅助函数会把可见轮廓水平居中，检查是否为单行，并保留 10% 的水平与 9% 的垂直边距。放不下的文字请缩短。横版构图要在竖版下重新搭建。

```python
from lettering import shape, caption, font_report

placed = caption("fonts/Regular.ttf", "Take two", size=62, y=.55)
assert placed.fits((192, 97, 1728, 983))

def measured_label(file, text, baseline=540):
    # A variable face may support this weight. Static versions need the real cut.
    axes = {tag: (lo, hi) for tag, lo, _, hi in font_report(file).axes}
    setting = {}
    if "wght" in axes and axes["wght"][0] <= 450 <= axes["wght"][1]:
        setting = {"wght": 450}
    line = shape(file, text, axes=setting)
    return line.place(44, 960, baseline, align=.5)
```

对可变字体，`font_report(file).axes` 列出标签、最小值、默认值与最大值。轴值同时作用于 HarfBuzz 排版与 Skia 轮廓。不可用的标签和超出支持范围的值都会尽早报错。报告中的 `weight` 与 `width` 给出 OS/2 类别。静态文件请核对是否具备所需字重。字幕辅助函数使用 regular 到 medium 的设置，并在存在时加测大写 H。有些字体需要人工核验。请以真实尺寸检查结果。

**原生文字**。产品自身的控件要使用其精确的文字度量。要在不丢失间距的情况下提取整形后的单词，用 `placed.select("word")` 或遍历 `placed.clusters`。每个片段都暴露其定位路径、文本、边界、基线、源索引与实测轮廓。[视觉特效与文字](/studio/type-and-vfx)包含一个穿过两个编辑器视图的固定移动，以及用 `st.reveal_mask` 制作的局部显现。

```python
import skia as sk
from lettering import shape

# A changing value keeps the same baseline and right edge every time.
def count(canvas, text, file):
    line = shape(file, text, features={"tnum": True})
    label = line.place(70, 1260, 568, align=1)
    assert label.fits((640, 450, 1290, 620), inset=12), (text, label.ink)
    canvas.drawPath(label.path, sk.Paint(Color=0xff121212, AntiAlias=True))
```

`line.width(size)` 包含字宽与空格。`placed.ink` 度量实际曲线。该框按左、上、右、下给出，处于任何外层相机运动之前。所有数值与对字距敏感的字对都要提前检查。确认字体实现了等宽数字，再用眼睛确认结果。一个在可读字号下放不下的长标签，需要更好的镜头。不要为了救一行字而缩小整个 UI。

静态文字之外，运动中的相机也要检查。传入一个函数，在每一时刻投影同一组局部点。本示例使用前文的相机（以秒计），以及一个应在整个移动过程中保持可见的标签。

```python
box = (1120, 612, 1420, 734)
def witnesses(t):
    return camera(t).corners(box)

def exposures(t):
    n = st.sample_count(witnesses, t, fps=60, shutter=.42, spacing=2)
    return min(n, 32)  # Check the sample spacing on every capped section.

for i in range(48, 96):
    x, y, X, Y = camera(i/60).bounds(box)
    assert min(x, y, 1920-X, 1080-Y) >= 24, (i, x, y, X, Y)
```

文本边界用 `placed.ink`。保留首帧、末帧与最贴近边缘的帧供检查。把 `samples=exposures` 传给渲染器。要覆盖每个对象运动最快的可见部分。新镜头处，在估计中用 `cut=True`，并把该帧通过 `cuts` 交给 `render`。以真实速度检查结果。

在每帧 125 像素的速度下，0.36 的快门会暴露 45 像素的位移。6 个采样会让一根笔画的副本彼此相距 7.5 像素；23 个采样则能控制在两像素以内。只在最快的帧附近增加采样，或减小曝光并在真实速度下检查新运动。对精细特征，测试 `spacing=1`。任何速度估计都不要包含硬切。

### 稳定缩小后的缩略图

当精细图像在倾斜表面上缩小时，某些光栅化路径会跳过应有的 mip 过滤。请把解码后的细节与一张高分辨率渲染后按面积缩小的小参考图对照。如果轨道、小字号文字或高光出现闪烁，试试 `raster_passes`。它挑选相邻的缓存分辨率，并随屏幕尺寸变化将其混合。它按 source-over 所需顺序返回最多两个 `(width, height, opacity)` 绘制调用。两层不透明度合计等于请求的不透明度。

以**输出像素**度量两条投影中线。源图像必须不透明。示例使用 Skia，以及调用方提供的、返回缩放后 Skia 图像的 `area(w, h)`。每幅素材都要按这些精确尺寸缓存。每张都用面积滤波从原图生成，例如使用 OpenCV 时的 `cv2.resize(rgb, (w, h), interpolation=cv2.INTER_AREA)`。

```python
import math
import skia as sk
import stage as st

def tilt_art(canvas, source_size, area, box, opacity=1.0):
    left, top, right, bottom = box
    cx, cy = (left + right) / 2, (top + bottom) / 2
    pts = canvas.getTotalMatrix().mapPoints(
        [(left, cy), (right, cy), (cx, top), (cx, bottom)]
    )
    def length(a, b):
        return math.hypot(a.x() - b.x(), a.y() - b.y())
    size = length(pts[0], pts[1]), length(pts[2], pts[3])
    dest = sk.Rect.MakeLTRB(*box)
    sampling = sk.SamplingOptions(sk.FilterMode.kLinear)
    for w, h, alpha in st.raster_passes(source_size, size, opacity):
        brush = sk.Paint()
        brush.setAlphaf(alpha)
        canvas.drawImageRect(area(w, h), dest, sampling, brush)
```

两次绘制使用同一组边界。抗锯齿边缘或圆角裁剪只对最终组合应用一次。透明来源请在同一个着色器中插值两个预乘样本，一次合成。角度很陡时，在整个表面上使用 GPU 导数与各向异性过滤。控件、动态文字与指针单独保留，并以最终分辨率绘制。

## 逐帧导出画布

在繁忙的机器上，实时预览可能跳过最快的瞬间。对可信的本地 Canvas 2D 影片，配合下面的钩子使用 [canvas_movie.py](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/canvas_movie.py)。它会画出每个请求的帧，慢电脑上也不例外。它只按画布自身的像素尺寸截取画布。每个可见图层都要画进去。播放器、控件与说明留在页面外围。

这条可选路线需要 NumPy 与 Python Playwright，并使用本地 Chromium 浏览器。要输出 MP4 再加 OpenCV 与 FFmpeg。传 `--channel chrome` 可使用已安装的 Chrome。请用全新的文件名分别试一张静帧、一小段与完整画面。

```sh
python "<S>/canvas_movie.py" --study undo --still contact.png --frame 147
python "<S>/canvas_movie.py" --study stagger --movie jump.mp4 --range 280 410 --width 960 --samples 3
python "<S>/canvas_movie.py" "film/index.html" --movie picture.mp4 --samples 3
```

在浏览器中打开[习作集](/studio-assets/studies.html)挑选时刻。导出涉及四个键：`palette`、`time`、`undo` 与 `stagger`。导出使用每个习作的初始设置。区间使用绝对帧号，且不包含末尾索引。

对你自己的项目，把所有脚本、字体与图片都放进 HTML 文件所在目录。渲染器在全新的离线浏览器上下文中打开页面，拦截本地请求并提供 `?cinetic=render`。只使用可信的源文件。页面就是可执行代码。在页面加载时暴露该对象。允许一个可选的 readiness promise，用于字体与已解码图像。此模式下要停用动画定时器与自动缩放。

```js
// 'screenCanvas' is the actual drawing surface. In this example the
// three-second film cuts at frame 84. Each shot paints the whole surface.
if (new URLSearchParams(location.search).get("cinetic") === "render") {
  window.cinetic = {
    canvas: screenCanvas, fps: 60, frames: 180, cuts: [84],
    ready: Promise.all([document.fonts.load("500 90px Studio"), art.decode()]),
    draw(f, n) {
      if (n < 84) drawSelection(f, n)
      else drawResult(f - 84, n - 84)
    }
  }
} else {
  startPlayer()
}
```

使用尺寸为偶数的固定画布、正整数帧率与帧数。第一帧为零。用 `n` 选择文案、计数器与镜头。运动用小数帧 `f`。每个 pose 都从其帧号推导，包括纹理的种子。多采样时，`--shutter .42` 覆盖帧间隔的 42%。把每个新镜头的首帧列入 `cuts`，让采样停留在剪辑的同一侧。导出器在浏览器内以黑色为底平均各次曝光。其他类型的遮罩请自行绘制不透明背景。

影片渲染会先画中间帧，跳回起点，再核对一次中间帧。如果它明显变化，查找某个时钟、某个加载偏晚的资源、某个未清空的缓冲，或依赖先前帧的模拟。同时以正常速度检查所请求的镜头。MP4 包含无声的 Rec.709 画面。在同一时钟上[完成混音](/studio/tools#render-and-mix)，然后[复查编码](/studio/tools#review-a-delivered-file)。

## 渲染与混音

自行构建 `scene(t, frame)`，返回形状为 (1080, 1920, 3)、dtype 为 uint8 的 RGB NumPy 数组。位置按 t（秒）渲染。frame 用于阶梯数据、单帧冲击、标识与镜头选择。例如 `frame >= press` 在每次曝光采样中都保持不变。光栅化的呈现要有正确的 alpha 处理与抗锯齿边缘。停帧时文字保持锐利。

```python
# Preview a short section. Stop is exclusive and all times remain absolute.
st.render(scene, "contact.mp4", 40, start=330, stop=400, samples=3)
# Schedule more samples on demanding camera moves.
st.render(scene, "picture.mp4", 40, fps=60, cuts=[360, 1590],
          samples=lambda t: 5 if 5.2 < t < 6.7 else 2, threads=4,
          cache="work/parts", chunk=240,
          inputs=[__file__, "fonts/Regular.ttf"], revision="take 1")

hit = st.Cue("audio/latch.wav", 360, 96, 0, .24, -12, "latch", pan=.12)
print(hit.contact())  # Check the sound that will actually play.
st.finish("picture.mp4", "launch.mp4", 40, 60,
          bed=("audio/score.mp3", .08), cues=[hit],
          ducks=[(360, .16, .08, 5)], log="cues.json")
```

这个小示例只是演示调用方式。请围绕你的影片创作配乐并安排其余特效。修订命名要唯一。`st.expose(scene, frame_number, samples=4)` 返回单张静帧。`linear=True` 在线性光下平均曝光，适合高光反射。`check(frame)` 可对每秒素材执行一次内存或中断策略。提交之前先留出一次真实测试的预算。复杂光照请在项目的 GPU 渲染器中实现同样的快门逻辑。

**找回昂贵的镜头**。第二次调用假设你从 Python 文件运行场景。把所有场景代码、数据、字体、纹理与着色器都列入 `inputs`。这些文件之外的改动（如种子或导入包的更新）要更新 `revision`。使用关于时间的确定性函数，包括采样数。每个 240 帧的分段在 60 fps 下对应屏幕上的四秒。中断后重新运行同一条命令即可。完好分段按 SHA-256 复用，新分段单独编码，最终装配复制它们的包并核对每个包的呈现与解码时间戳。已完成的输出文件会受到保护。为分段与装配后的画面预留空间。把 `cache`、`chunk`、`inputs` 与 `revision` 一并省略，可做一次连续编码。编码器重启的接缝两侧要检查颗粒与画质。

**保留已通过的镜头**。修订单个交换时，在绝对帧时钟上分别渲染无声 MP4 区段。stop 为开区间。所有镜头使用相同的编码器设置与帧率。纳入足够的进入与落定段，覆盖新运动影响到的每个快门采样。

```python
# The opening [0, 360) and ending [480, 2400) are approved.
st.render(scene, "turn-03.mp4", 40, start=360, stop=480, samples=4, cuts=(412,))
st.stitch([(0, 360, "open.mp4"), (360, 480, "turn-03.mp4"),
           (480, 2400, "ending.mp4")], "approved-picture.mp4", fps=60)
```

明确指定各文件。`stitch` 会核对接续自零的区间、尺寸、AVC 头、包时序与帧数。它直接复制已编码的画面包，不做额外压缩。为分段加上成品画面预留临时空间。两处接缝以及任何跨越接缝的运动都要检查。音频要对着完整画面收尾。如果剪辑改动了时序，先回头检查下游提示点与受影响的镜头。

`Cue` 的参数包括：文件、从零起算的目标帧、**以毫秒计的源素材绝对撞击点**、修剪起点与长度（秒）、峰值 dBFS，以及描述性动作名。可选 pan 范围为 −1 到 1。`speed` 同时改变音高与时长。`reverse=True` 在修剪范围内镜像对齐。`tail` 是以秒计的释放淡出。duck 是一个元组：动作帧、提前秒数、恢复秒数与以 dB 计的衰减量。画面与声音使用同一事件帧。

**检查咔哒声**。一个版本可以与剪辑完美对齐，而它的咔哒声却晚到一帧。例如，标记在 3 ms 的释放，其主脉冲可能在 26 ms。两处标记都要核对。在 `hit.contact()` 中，`rise_ms` 是第一个进入局部峰值 20 dB 范围的采样，`peak_ms` 是两个声道中绝对值最大的采样。二者都相对于所选画面接触点，按播放顺序。正值表示偏晚。`source_ms` 在未修剪的源素材中定位该峰值。

要得到干净利落的独立开关声，请把 `hit.at_peak()` 与原始素材对照试听。它返回一个用于混音与最终检查的新 cue。默认窗口向标记前延伸 20 ms、向后延伸 35 ms。如果结果显示 `multiple`，用 `before_ms` 与 `after_ms` 收窄以隔离目标那一击。结果显示 `edge` 时则加宽。滚轮、木质、气息与渐强请用耳朵判断。按键在停住之前明显下压时，要为这段预行程留出空间。如果你添加自己的滤波器，请在剪辑后的 48 kHz 单声道或立体声特效上使用 `st.contact(dry, hit_s)`，标记以播放秒数计。最后再对照最终画面核验一次。

剪辑配乐时，传入一个 48 kHz 立体声数组作为底床。`st.music_cut(file, [(0, first_source_time), (cut_frame, new_source_time)], seconds=40, fps=60)` 借助新节拍前的重叠，把每个源素材时刻对齐到指定目标帧。选用气质相容的乐句，并为原有结尾留出余地。`st.mix_audio(seconds, fps, bed, cues, ducks)` 返回供检查的预混。`st.finish` 测量预混、执行第二遍响度处理，并在画面不变的情况下封装立体声 AAC。它用 FFmpeg 测量解码后的真实峰值。若超过 `max_peak`（默认 −1 dBTP），会整体压低混音并从原始 PCM 重新编码，总共最多尝试四次。峰值检查失败时不会写出目标文件。从返回字典读取 `true_peak_dbtp`、`trim_db` 与 `attempts`。增益压得较多时，最响的接触点值得再听一遍。交付前再核对整体响度与同步。

当母带与特效都出自你手时，把已知录音与编码结果对照。使用与混音相同的 `Cue` 对象。保留原始 cue 表。

```python
import json
from pathlib import Path
found = st.sync_cues("launch.mp4", [hit], fps=60)
Path("matches.json").write_text(json.dumps(found, indent=2), encoding="utf8")
```

把 `matches.json` 传给 `review.py --cues` 可获得额外的时序证据。该测试在接触点前后 85 ms 内查找。强匹配的延迟在版本偏晚时为正。要确认两条流同时开始。自定义混音可用 `st.find_hit(program, take, target_s, hit_s)`，接受 48 kHz 浮点立体声采样与以秒计的时间。请使用经过变速、反转与滤波之后的已剪辑版本。重复的循环、安静的尾音、重度处理或互相竞争的声音都可能产生微弱、含混或错误的匹配。移动任何东西之前先听。

### 用立体声跟随画面

对在画面中移动的明确声源，跟踪一个物理点或一组对象的可见中心。使用版式与相机运动之后的最终屏幕投影。两组分离运动的主体各自保有独立的路径与声音。配乐与任何无关的环境声留在各自的立体声场中。

```python
import stage as st

# Absolute picture frame and x in a 1920-pixel composition.
positions = [(350, 958), (355.5, 800), (360, 568), (365, 522)]
dry = st.Cue("audio/latch.wav", 360, 96, 0, .24, -12, "Selection lands")
moving = dry.follow(positions, width=1920, reach=.6)
sound, contact_seconds = moving.sound(fps=60)
```

`follow` 返回一个副本。路径取代固定 pan。`reach` 以 0 到 1 设定任一边缘处的最强平衡。出画位置停在边缘。帧号必须严格递增。平衡在给定位置之间插值，区间之外保持首末值。快速转向要以子帧采样。每条轨迹都要留在自己连续的镜头内。

`mix_audio`、`finish` 与 `sync_cues` 使用项目速率。单独核对时，请把同一个 `fps` 传给 `sound`、`contact` 与 `at_peak`。曲线跟随剪辑后的接触点，包括反转、变速或在影片开头处修剪的版本。居中的单声道版本上，声道功率之和保持恒定。立体声录音保留其原有的左右内容。宽广的录音在进一步移动之前先试听。结果要在单声道与低音量下各比较一次。

## 在短样片上检查色彩

用几帧有代表性的画面，以及与最终影片**相同的管线**（包括封装器），把一个深色中性色、一块浅色背景与最亮的品牌色和你的原始素材比较。在只有一条视频轨的受限 Rec.709 H.264 导出上，运行：

```text
python <S>/review.py proof.mp4 --color-only
```

它读取流信息，并尝试把 MP4 颜色盒与第一个 AVC 头分离。它不写出任何文件。预期的 primaries、transfer 与 matrix 码都是 1，full-range 标志为 0。尤其要注意，两个 unspecified 码（2, 2, 1）可能藏在一份看似正确的合并流报告背后。部分结果请自行核对。缺少 `trace_headers` 或单个颜色盒追踪的 FFmpeg 构建可能只暴露合并后的标签。完整的 `--web` 复查会在最终导出上做同样的比较。

对已为 Rec.709 显示准备好的全范围 RGB 像素，管线使用下面这个 FFmpeg 输出滤镜。它先转换像素，再标记离开滤镜的帧。把同样的值一路带到编码器，并检查封装后的文件。

```text
-vf "scale=in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv
```

线性光、HDR、宽色域或使用其他传递函数的素材，都要在上游完成相应转换。只打标记不会改变底层的值。如果探测工具与预期不符，先弄清像素是怎么生成的，再决定一次 remux 是否足够。

## 检查交付文件

### 单独审视文案

一部发布影片可能通过了技术复查，观众却仍不知道产品是做什么的。渲染之前，把真正的宣传语言与剪辑师的描述、UI 标签区分开。凡引入可见文案短语的节拍（包括产品演示或特效）都要加 `line`。用实际的文字。可再加一个简短的 `role`，如 “promise”、“exception” 或 “proof”。`label` 保留为剪辑师的描述。`readable` 设为该短语首个可辨读的帧。`read_until` 设为这种读感不再成立的首帧，即便它延续到下一个动作。用最后一次变化的真实位置，而不是动画曲线的终点。

一个 60 fps 的简短计划大致如下。

```json
[
  {"frame":0,"kind":"copy","label":"A selection expands","line":"Keep the last take","role":"promise","readable":40,"read_until":142,"carry":"the highlighted take"},
  {"frame":99,"kind":"action","label":"The edit closes the earlier gap","feature":"Trim","readable":122},
  {"frame":145,"kind":"effect","label":"Two waveforms meet","line":"Even the breath","role":"detail","readable":163,"read_until":236,"carry":"the quiet waveform"},
  {"frame":240,"kind":"brand","label":"The mark locks","readable":261}
]
```

```sh
python <S>/review.py --plan edit.json --seconds 6 --fps 60
```

使用计划影片的实际时长。这一步只打印 JSON，不需要影片、编码器或网络。在 `script` 部分，按顺序只读各行。检查目的多早变得清晰。看那些间隙：哪些是有用的演示？哪些是关于示例的微型故事？重叠区间在 `clear_frames` 中只计一次。密集短语会基于以空格分隔的单词生成时序问题。它无法判断所有语言中的阅读难度。这里没有任何评分能确立质量。

### 为单行文字计时

在本地打开 [Phrasing](/studio-assets/phrasing.html)。试试 **How do you | search | for a sound?**。先念一遍，凭听觉设定三个起点。拖动竖条，或将其聚焦后用方向键微调。点击其中的单词检查到达时刻。阴影区间显示该组落定所需的时间。窗口为 60 fps 下的 150 帧。

- **Into focus** 让每组文字以完整尺寸上屏，并解析其上浮、颜色与模糊。**Under an edge** 让字形绘制从遮罩下浮现。**Lead** 控制前面的词多早开始腾出空间，**Centering** 控制移位持续多久。较长的补充要注意右边缘。
- 选择你的 TTF 或 OTF 以核对近似间距。配合 **Add sound**，选择最长三分钟、48 MB 以内的本地单声道或立体声文件。**Clip start** 选定 2.5 秒循环的首帧。录音按预览速度播放，慢放会降低音高。
- 选择 **Save A**。只改一处，然后在输入框外按 **A** 或使用 **Show A**。两个版本都保留当前帧并使用同一段音频。试试更早的移位，并在正常速度下听。哪个版本能让你读完最后一组而不必回追第一组？
- **Save HTML** 把当前版本保存为一个无声、可播放的 1920 × 1080 镜头。保存前先在 Phrasing 里改好文字或字体。文件包含文字、时序以及每组一个透明光栅遮罩，不含字体文件与录音。空格播放或暂停，方向键逐帧步进。该输出可直接配合[画布导出](/studio/tools#export-a-canvas-by-frame)。合成时，await `window.cinetic.ready` 后调用 `window.cinetic.words(ctx, f)`，即可在 1920 × 1080 表面上只画文字。改色或重新计时可以复用现有遮罩。
- **Copy Python** 给出 [`kinetic.Phrase`](/studio/type-and-vfx#balance-across-a-short-addition) 的整形行设置、入点与绘制函数。把 `font` 设为同一款已获授权的字体，在 1920 × 1080 下以局部帧号调用 `words(canvas, f)`。它只绘制墨迹。所选声音请另行混音。录音中使用相同起音。该页面离线运行。重置或关闭页面前，先保存镜头或代码。

在一条从左到右的短行上保留一至八组文字。浏览器测量可能与最终整形不同。实际间距、交叉与停留时间要在渲染中检查。要同时检查多行，请使用对照图（map）。

### 在影片诞生前先演练文字

加上 `--html --out work/rehearsal` 即可只用对照图演练。在现代浏览器中打开生成的 `index.html`。主视图上空格播放或暂停。方向键步进一帧，Shift 加方向键步进一秒。选中一行可跳到它的首个清晰帧。重复控件单独隔离这次读感。重叠会同时出现。空区间在播放时保持空白。绿色区段标记清晰区间的并集。列表中某一行的右缘显示其在画面中的时长。拖动时间线可停在指定帧。点击时间显示可把该精确位置写入地址。例如 `index.html#film-2@87` 会在帧 87 打开第二个脚本。该链接需要同一份演练文件。本地配乐在重新打开后需要再次选择。

要在共同时间线上比较多个创意，重复 `--plan` 并可选择为每张对照图指定一个 `--name`。在 **Compare timing** 下选择影片名，比较各方案中的同一时刻。点击彩色条带可尝试不同位置。至少三个词的共享行会列出供比较，大小写与标点忽略。每部影片的开头也要读。换个名词可能掩盖同一套文案。

```sh
python <S>/review.py --plan a.json --name "Take one" --plan b.json --name "Take two" --fps 60 --seconds 45 --html --out work/read
```

**Add audio** 用本地曲目为文字伴奏试听。它从零播放，在较短的那个结尾处停止。为每部影片各选一个文件。文件留在本地，页面关闭即被遗忘。演练用字体中性且贴合屏幕。真实的清晰度与对比要在导出画面中检查。输出目录专用于这次比较。

真正导出时，用 `--launch --edit edit.json --html` 运行常规影片复查。**Script** 标签页可单独隔离每个标记短语，并循环其精确清晰区间。**Words only** 隐藏画面，只以中性字体在真实时刻演练这些短语。关闭它以测试真实字体、遮挡与对比。脚本描述的始终是剪辑 A。在 **Script** 中选中一行并打开 **Frames**。`words-*.png` 的每一行依次显示前一帧、首个清晰帧、中点、最后清晰帧与后一帧。在影片两端则重复最近的画面。点击单元格可查看剪辑 A 中该帧的实际画面。每行整体都要检查，尤其当新词越过前一个词时。如果某列已经模糊，或下伸部仍未露出，就要修正区间或运动。这些印样使用你提供的区间，不识别文字也不判断可读性。**Reads** 标签页还包含被标记的非语言动作与结果。

**可选的剪辑对照图**。把 `edit.json` 写成观众应当注意到的变化数组。在下面的复查命令中加上 `--edit edit.json`。这能让剪辑师把计划与从实际 MP4 中采样的图像直接对照。下面是一个简短演示的紧凑示例。请使用你剪辑中的真实帧号。

```json
[
  {"frame": 0, "kind": "product", "label": "Recognize the session", "sample": 12},
  {"frame": 48, "kind": "action", "label": "Select the second take", "feature": "Takes"},
  {"frame": 112, "kind": "result", "label": "A shorter attack", "sample": 134},
  {"frame": 154, "kind": "action", "label": "Line up the new attack", "feature": "Snap"},
  {"frame": 207, "kind": "result", "label": "Play both tracks together"}
]
```

从零开始，使用递增的整数帧号。一个节拍结束于下一节拍之前，最后一个节拍延伸到文件末尾。`sample` 是该区间内可选的绝对帧，缺省时样片显示其中点。`kind` 由剪辑师从 `product`、`action`、`result`、`context`、`effect`、`copy` 或 `brand` 中指定。演示消失在特效里时用 `effect`。带轻微光效响应、仍清晰可读的可用控件也算 `action`。`feature` 在有帮助时标记可识别的能力。拼写要准确。复查把前三种 kind 合并统计，并列出远离它们的区段。它不识别对象，也不判断哪些镜头有效。

配合 `--html`，**Edit** 标签页跳到每个节拍，并在循环模式开启时循环所选区间。**Frames** 打开对应的印样，每张 PNG 最多 24 个采样。检查每个标签是否真的描述了图像。改掉放错的采样，或修好镜头。把 `edit-01.png` 与 `overview.png` 对照。只展示最佳帧的计划可能掩盖远离产品的漫长区段。


```text
python <S>/review.py launch.mp4 --fps 60 --size 1920x1080 --seconds 40 --max-peak -1 --web --auto --html --cues cues.json --frame 1590 --detail 360 960 540 --width 256 --out proof
```

- 在本地打开 `proof/index.html`。点击某个变化或提示点，用方向键步进、缩放、循环或以四分之一速度播放。播放器按路径引用影片，二者的相对位置要保持不变。浏览器跳转可能不精确。签字确认请以精确解码的条带为准。
- **Compare cut** 打开另一部同时长的本地影片。A 是被复查的导出，B 是备选。备选停留在本标签页内。用按钮或字母键选择 A 或 B。暂停时在同一时刻比较。开启 Loop 播放时，切换会从头重放循环。每个版本播放自己的音频。做画面测试请使用相同的混音与电平，也要在静音状态下比较。所有图表、时序、帧号、剪辑笔记与解码印样都指 A。让两个导出的节奏对齐以检查单个姿势。用 × 移除 B，或关闭标签页。
- `Frames` 在当前位置打开总览或某张印样。选择一张印样后点击瓷贴即可跳转。配合 `--detail FRAME X Y`，原生印样会把固定裁剪居中在像素 X,Y 上，并钳制在图像边界内。裁剪宽度用 `--width`。扫描线 PNG 把原始的第 Y 行随时间堆叠，每帧占六个显示行，最上最早。一次运行请求多个点可共享一次解码。
- `overview.png` 在整段时长上采样剪辑。每张 `strip-*.png` 按阅读顺序显示相邻帧。琥珀色边框标记所请求的帧。`--radius 12` 给出每条最多 25 张画面。`--at` 接受秒数。高分辨率的单帧可用 FFmpeg 加 `select` 滤镜提取。
- `report.json` 列出精确索引、检测到的异常与技术错误。`delta.csv` 把每帧的视觉变化与亮度同单声道音频峰值配对。立体声时它是文件采样率下 (left + right) / 2 的峰值。反相声道可能互相抵消。响度与真实峰值读数使用原始声道。`--cues` 接受 JSON 数组或含 `frame,action` 列的 CSV。接触点偏移比较邻近的**混音**峰值与整帧变化，两者都不能指认具体声音。请核对单独的版本。可选加上来自源匹配的 `evidence,delay_ms,correlation`。两项测量都有时用 `match`；测量不可用时留空并标注 `weak` 或 `ambiguous`。
- `--web` 可选检查特定交付预设：逐行 H.264、yuv420p、受限 Rec.709、方形像素、恒定节奏，以及起点匹配的 48 kHz 立体声 AAC。其他规格请省略它。要以 RGB 交付到该预设，请做显式转换，并标记最终的 matrix、range、transfer 与 primaries。参见[短样片色彩检查](/studio/tools#check-color-on-a-short-proof)。
- `--minimum 40` 测试一个下限。`--strict-cadence` 拒绝清晰运动期间持续的重复模式，包括常见的 24、25、30 与 50 fps 到 60 的转换。极慢的运动、叠化或移动的叠加层可能掩盖重复帧。有意的定格动画请目检。`--silent` 允许有意的无声剪辑。`--auto` 保留你选定的条带，并在其之外寻找额外事件。列出的其他事件要逐项检查。
- 复查建议不同于技术故障。低运动的字标属正常。闪现是刻意剪辑、移动对象还是损坏帧，需要剪辑师判断。任何修复之后都要重新检查最终封装的完整文件。

### 检查一处接缝

同样的剪辑对照图配合 `--plan` 或 `--launch --edit` 使用。字段只在有帮助处添加。这里帧 89 属于第一个节拍，帧 90 属于下一个。那个字母贯穿两者。

```json
[
  {"frame":0,"kind":"copy","label":"A question about the route","lead":"type","line":"By the river?","readable":18,"read_until":96,"carry":"the bend in the sentence"},
  {"frame":90,"kind":"action","label":"The river becomes a route on the map","lead":"image","motion":"fold","carry":"the same bend","join":[72,90,116]},
  {"frame":136,"kind":"product","label":"See the chosen route","lead":"ui"}
]
```

- **lead** 指明该节拍中观众跟随的对象。可选 `type`、`image`、`ui`、`object` 或 `mark`。报告在 `passages` 中把相邻的同 lead 条目编组，被跳过的节拍会打断编组。连续三个文字、UI 或对象节拍会引发对处理方式的追问。一段较长的演示也可以完全正确。
- **join** 包含三个从零起算的帧，全部**含端点**。标记开始、作者设定的接触点与第一个有效结果。接触点要放在本节拍内。进入或跟随动作可以跨越多个剪辑点。该区间与阅读窗口相互独立，后者的 `read_until` 为开区间。

在配合 `--html` 的影片复查中，选择 **Joins**、某一行、**Loop** 并播放。点击 **Contact** 跳到你所选帧上的白色刻度。**Max Δ** 跳到剪辑 A 中最大的画面变化处，即区间内相邻小帧之间的最大平均亮度差。别处的剪辑可能主导这一度量。让剪辑与实际动作和声音保持对齐。

打开 **Frames**。每行给出起点、一个进入帧、**接触前的画面、接触点、下一画面**、释放与结果。极短的区间会重复画面。点击任意瓷贴可按帧号查看解码后的剪辑 A。拖动或用方向键检查同一细节是否幸存。再以回放速度检查一次接缝。

## 编排一行文字与一次形状变化

做发布影片，从[镜头方法](/studio/launch)开始。可选的[运动函数](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/motion.py)处理屏幕上的精确位置，不内置视觉风格。脚本目录用法如下。文字示例需要一款经过核验的 regular sans 字体。轮廓示例只用 NumPy。

### 以原始尺寸交换文字与图像

这个例子在一行短句中为一张印刷图像腾出物理空间。它保持共同基线，用真实墨迹居中可见组合，在帧 90 交换中间项，并让两侧词语释放。它返回整个快门内的位置。请用选定的素材替换文字与时序。剪辑之后，把一张真正准备好的图像或动画绘制进返回的矩形。宽高比不同时，由源宽度计算高度。

```python
import sys
sys.path.insert(0, "<S>")
import lettering as lt
import motion

face = "fonts/Regular.ttf"
words = [lt.shape(face, x).place(66, 0, 562) for x in ("Print", "this", "again")]
old_w = words[1].ink[2] - words[1].ink[0]


def print_exchange(canvas, paint, seconds, frame):
    switch = motion.exchange(seconds * 60, (76, 90, 108), old_w, 202, clearance=14, latch=frame)
    slots = motion.row([words[0], switch.width, words[2]], 960, gap=21, safe=(192, 1728))
    for k in (0, 2):
        canvas.save()
        canvas.translate(slots[k].dx, 0)
        canvas.drawPath(words[k].path, paint)
        canvas.restore()
    middle = slots[1].center
    if not switch.new:
        canvas.save()
        canvas.translate(middle - words[1].anchor()[0], 0)
        canvas.drawPath(words[1].path, paint)
        canvas.restore()
        return None
    y = 540 + 13 * (1 - switch.resolve)
    return middle - 101, y - 73, middle + 101, y + 73
```

每一帧都要跑宽度测试，包括预备动作最宽的间隙。裁剪只发生在预定父级之内。平移的主体要在每个子帧把真实投影宽度写进版式。版式接受各不相同的间距数组。从右到左的文案请以视觉顺序传入已整形的文段。连写文字与连字保持完整。整行都用目标语言设计。

### 让影像从文字中透出

让一段素材的某个部分在一个单词内部可见。字母张开时，让同一动作以完整尺寸继续。用一段较短且已通过的版本，并[找到它的帧号](/studio/tools#read-every-other-frame)。配合 [footage.py](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/footage.py)，**first 为闭区间、stop 为开区间**。该版本遵循源素材的呈现时间戳，包括可变的帧时长。曝光用小数遮罩位置，画面在整个输出帧内使用同一个保持时刻。

```python
import footage as ft
import graphic as g
import lettering as lt
import skia as sk
import stage

screen = (0, 0, 1920, 1080)
word = lt.shape("fonts/Medium.ttf", "together").place(
    333, 960, 540, align=.5, center_ink=True
).path
with ft.clip("team.mp4", 42, 108) as take:
    def shot(seconds, frame):
        surface = sk.Surface(1920, 1080)
        canvas = surface.getCanvas()
        canvas.clear(0xFF101218)
        picture = take.at(frame / 60)
        # One circular opening joins the lettering and the full frame.
        path = sk.Path(word)
        p = min(1., max(0., (seconds * 60 - 18) / 19))
        if p > 0:
            opening = sk.Path().addCircle(960, 540, 1110 * p * p * (3 - 2 * p))
            path = sk.Op(path, opening, sk.PathOp.kUnion_PathOp)
        ft.fill(canvas, picture, path, box=screen)
        return g.rgb(surface.makeImageSnapshot())

    stage.render(shot, "proof.mp4", 1, samples=3, threads=2)
```

这个一秒的示例假设源素材为 60 fps。开口要对准单词内有意义的一点。用并集保留字洞，直到开口触及它们。完全覆盖后，用[接缝](/studio/graphic-tools#compare-both-sides-of-a-cut)把结果与同一源帧对照。动画覆盖遮罩用 `g.cover(canvas, alpha, ft.paint(picture, screen))`。

- **固定画面**。复用同一框。源上的归一化 `focus` 在裁剪允许的范围内对准框内的 `pin`。`zoom=1` 是最小覆盖。移出框外的部分会被 `fill` 裁掉。
- **移动画面**。省略框，让画面贴合变化的墨迹边界。若裁剪应保持不动，给窗口保留固定宽高比。
- **时序**。`take[57]` 是源素材绝对帧 57。`take.at(0)` 给出修剪段首帧。在帧 600 插入时，该版本在屏期间使用 `take.at((frame - 600) / fps)`。修剪段之外它保持在最近的端点。源音频留在剪辑时间线上。
- **开销**。使用可信的本地不透明 SDR 影片（方形像素），并需要 FFmpeg 与 ffprobe。临时文件每个解码像素每帧占四字节，此处约 522 MiB。设 `width=960` 获得更轻的预览，`folder=...` 指定临时盘，`max_mib=...` 调整每个打开版本 1024 MiB 的上限。内存中只缓存最后一次请求的图像。退出代码块即释放文件。

### 让一行文字随材质运动

设想一条纸带穿过扫描仪。印出的名字跟随纸张，直到墨迹分离。弯曲期间，让一个词保持刚性，从真实曲线边缘推导其位置。距离以输出像素计。较短的物理跨度对小角度转动敏感；接近词宽的跨度让整个词轻轻倾侧。先整形，再用单一 pose 移动墨迹。这样可以保留字距、连写字母与笔画粗细。

```python
import sys
sys.path.insert(0, "<S>")
import numpy as np
import lettering as lt
import motion
from stage import Pose

face = "fonts/Regular.ttf"
x = np.linspace(80, 1840, 481)
edge = motion.Polyline(np.column_stack((x, 560 + 69 * np.sin(x / 343))))
run = lt.shape(face, "Paper").place(62, 0, 0)
anchor = run.anchor(0.5, 1)
width = run.ink[2] - run.ink[0]


def on_paper(progress):
    px, py, theta = edge.pose(330 + progress * 1060, width, offset=-20)
    return Pose.focus(anchor, (px, py), angle=theta)


# Test projected ink against a fixed scanner control throughout the movement.
times = np.linspace(0, 1, 481)
bounds = [on_paper(float(t)).corners(run.ink) for t in times]
control = Pose().corners((1034, 702, 1196, 780))
gaps = motion.quad_gap(bounds, control)
tightest = int(gaps.argmin())
assert gaps[tightest] > 12, (times[tightest], gaps[tightest])
```

绘制时使用 pose 的平移与以弧度计的角度。从左到右的水平路径上，正 offset 指向下方。`edge.at(s)` 只返回点。`edge.pose(s, footprint)` 也接受距离数组。开放路径默认拒绝超出端点的行进。给 `at` 或 `pose` 加 `extend=True`，可沿首端或末端切线继续行进到镜头所需的距离。轮子或连续环路传 `closed=True`，让距离穿过接缝延续。插值一串返回的角度之前先用 `np.unwrap`。

`quad_gap` 按周长顺序检查凸投影边界。零表示接触，负值表示重叠，正值是最近距离。运动快的地方要采样整个快门。外描边、斜角或阴影在关键时也要纳入。围绕最紧 pose 的区间再用更高密度测一遍。有意的交叉要显式处理，并保持正确的遮挡顺序。间距描述的是边界；字腔（counter）或其他透明开口仍需墨迹级别的检查。

### 把印出的形状变成开口

把离场轮廓上的真实点钉到下一轮廓的对应点上。剪辑两侧使用相同坐标，包括任何父级变换。按**顶点索引**设置一到四个关键地标。第一对确定一条接缝。路径自动闭合。与首顶点重复的末顶点会被忽略。

```python
import numpy as np
import motion

label = [(760,466),(1160,466),(1160,614),(760,614)]
opening = [(817,415),(1082,415),(1136,469),(1136,665),(817,665)]
edge = motion.contour(label, opening, pins=[(0,0),(1,1),(2,3),(3,4)], spacing=4)
arrival = 2.4 + (edge.start[:, 0] - 760) / 400 * .08


def opening_at(t):
    phases = motion.sweep(t, arrival, duration=.27, attack=.36)
    return edge.at(phases)


for t in np.linspace(2, 2.55, 60):
    assert motion.area(opening_at(t)) > 0
assert np.allclose(opening_at(2.6)[list(edge.pins)], np.array(opening)[[0,1,3,4]])
```

算法在地标之间配对归一化弧长，并把每个源的顶点保持在端点。绕向自动对齐。带孔的轮廓需要为每个字腔单设一个环，并使用正确的填充规则。中间 pose 一定要检查。仅凭有符号面积无法发现自相交。如果中间形态折得不对，重新放置钉点、改排一次带遮罩的剪辑，或改用真正的实体。扫描或动画材质需要自己的空间，轮廓可以在不拉伸内容的情况下裁剪该空间。

### 以材质变化为先导

使用真实的场值，例如到物理运动边缘的距离，或墨迹到达表面的先后次序。尽可能在渲染循环外预计算。返回覆盖量，以及一个可选的、在两端都消失的窄响应。两者都限制在真实主体之内。

```python
import motion
import numpy as np

def reveal_print(arrival_map, paper_mask, t):
    fill, front = motion.ridge(arrival_map, t, softness=1.5, band=2.2)
    return fill * paper_mask, front * paper_mask

y, x = np.indices((96, 160), dtype=np.float32)
order = np.hypot(x - 58, y - 45)
mask = (y >= 7) & (y < 89)
ink, wet_edge = reveal_print(order, mask, .52)
assert not wet_edge[0].any()
offset = motion.center_mark([(12, 5, 96, 89), (112, 16, 375, 77)], frame=(1920,1080))
```

遮罩用 [0,1] 的浮点值。场、柔和度与带宽共用同一单位。硬边胞状到达可用 [stage.reveal_mask](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/stage.py)，它在既有遮罩的单元格上施加有序显现。移动的窄带只用于表现材质后果，泛泛的亮色描边很少必要。最后的落版签名给 `center_mark` 传入紧致的可见边界。它返回的平移只对组合应用一次。落定位置设在最后一个清晰 pose，并贯穿结尾停帧保持不变。

### 让笔尖留下痕迹

一帧快速运动可以让工具移动几十像素。每帧只盖一次章会留缺口。单独做擦除动画会让墨迹跑到工具前面。用 `motion.imprint` 求解移动的笔尖何时首次触及每个采样。工具与遮罩喂同一条路径。弯曲的笔毛要在形变之后记录其端点。如果纸面在动，就在附着于纸面的坐标系里计算，并随它投影结果。

```python
import motion

# Absolute frame, x, y and contact radius, with one list per bristle or stroke.
tips = [
    [(56, 703, 488, 2), (60, 785, 453, 8), (67, 972, 486, 0)],
    [(56, 701, 501, 1), (60, 782, 469, 3), (66, 944, 492, 0)],
]
paper = motion.imprint(tips, (300, 80), origin=(690, 435), samples=2)
ink, glint = paper.at(60.25, develop=.4, wet=3)
assert ink.shape == glint.shape == (80, 300)
assert ink.any() and glint.any() and not ink[:, -70:].any()
assert not paper.at(72, develop=.4, wet=3)[1].any()
```

只烘焙一次。用实际的小数曝光时刻采样 `at`。覆盖量在 `develop` 时间内上升，其后第二张遮罩在 `wet` 时间内衰减。二者都使用输入的时间单位。颜料与第一张遮罩混合，第二张影响表面粗糙度或反射光。第二张遮罩已包含覆盖量。

位置与半径线性插值。弯折处更密地采样曲线。每次抬笔都拆分列表，新涂层单独做一次 imprint。同一次 imprint 内经过既有痕迹时保留最早的接触。裁剪范围要紧。每轴两个采样时，仅缓存的时间在完整 1080p 表面上就占约 63 MiB。

## 在没有片名与配乐的情况下测试开场

问问自己，观众仅凭画面能看出什么。第一印象测试时，隐去创作简报，甚至隐去文件名。[study 工具](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/study.py)需要 Python 3.10+、NumPy 与带 ffprobe 的 FFmpeg。使用每张画面带一个带时间戳包的本地影片。

```sh
python <S>/study.py launch.mp4 alternate.mp4 --first-look --out work/look
```

先看 `01-open.png`。它的 16 张画面把前六秒等分并显示每格中点。影片短于 18 秒时，开场取前三分之一。在手机尺寸下，你能说出产品是什么、它承诺什么、谁会在意吗？在看 `01-rest.png` 之前先写下答案。第二张网格用 25 格采样其余部分。示例是否强化了承诺？结尾如何？以同样顺序比较另一部影片。找出那种只有看过创作简报才说得通的宣传语。

编号按输入顺序排列。`times.json` 列出每张网格中从零起算的帧号与实际呈现时间。长时间停帧可能重复出现。网格不给画面添加文件名或标注，呈现的仍是原始素材。请保持私密。稀疏的静帧可能错过关键的词或一次平滑的转场。改动剪辑之前，任何疑点都要在连续播放中以全速核对。

## 隔帧阅读

用于对一部给定影片或你自己的导出做细致的运动研究。输入是已存在的本地影片。工具按呈现顺序流式读取画面，需要 NumPy、FFmpeg 与 ffprobe。每次都用新文件夹。**印样请保持私密**。其中包含原始素材画面。

```sh
python <S>/study.py sample.mp4 --every 2 --out work/survey
python <S>/study.py montage.mp4 --every 2 --panel all --out work/four
python <S>/study.py montage.mp4 --every 1 --panel br --span 70 103 --out work/corner
python <S>/study.py sample.mp4 --every 2 --span 95 161 --region .22 .4 .78 .6 --html --out work/change
python <S>/study.py sample.mp4 --every 1 --span 135 145 --ink dark --region .42 .44 .64 .55 --out work/word
```

从总览或正常速度观看开始。挑出最有用的一秒，想想观众在之前一秒里已经看到了什么。印样从左到右、再从上到下阅读。每帧下方的数字是它在原始影片中从零起算的位置，右侧读数是以秒计的经过时间。记下每行的首个可读帧、最后一个安静帧与第一次打断。在同一区间内跟随主体。文字几乎不动时，注意它们周围的空间。

- `--every 2` 显示帧 0 以及每隔一帧的画面。`--span 70 103` 从帧 70 开始，在 103 之前停止。`--every 1` 给出每个原生呈现，直接用于转场本身。跨度不超过 160 张画面时，长边可达 448 像素；更宽的概览最多 192。相邻帧可能完全相同。两部影片帧率不同时，务必比较经过时间。
- `--panel all` 把四等分各自独立处理。也可选 `tl`、`tr`、`bl` 或 `br`，对应左上、右上、左下或右下。每个面板保留原始帧号与时钟。检查每个片段实际在哪里循环。
- `-check-` 印样会按需补上最后一帧，以及落在采样之间、可能只差一帧的变化。这类候选是相邻两次图像差都很大、而两侧画面反而更相似的帧。角落里的微小变化或快速移动的边缘可能逃过检测。实际的接缝务必逐一检查。
- `sequence.json` 按顺序列出每个输入的印样与位置。每个视图内，`frames` 与 `extra` 给出常规印样与检查印样中的源帧号。`motion` 给出相对上一原生画面在三个预览通道上的平均绝对变化。时间与运动都从请求的首帧开始，首个差值为零。连续剪辑、相机运动与曝光变化可能给出相近读数。

加 **`--html`** 可在输出目录的 `index.html` 中把采样印样作为无声序列打开。用来源与面板菜单，方向键步进，空格播放。用 **I** 标记第一张清晰画面，**O** 标记最后一张。播放在这两个标记之间循环，**X** 清除标记。经过时间包含两个端点各自的原始时间戳。要精确选择请用 `--every 1`。更大的步幅会把采样画面保持到下一个可用画面。图表与均值仍使用相邻源帧，即便在采样之间也是如此。负载下播放可能跳过画面。

在页面地址后加 `#in=101&out=147&at=117` 可直接打开一个区间。播放器会对齐到第一个视图中可用的画面。区间有助于比较一个可读短语的时长与剪辑点处短得多的运动。同一视图内各线共用一个刻度；跨视图比较时请核对百分比。

要比较**短语与其周围环境**，用 `--region` 给出小数的左、上、右、下边缘。每个视图内，`zones.inside` 与 `zones.outside` 给出各自区域相对前一原生画面的变化比例。预览中任一通道变化达到 255 分之 22 及以上的像素计入。首个差值为零。框覆盖整个视图时，outside 值为 null。

看 `-zones-` 印样。每行包含前一画面、变化像素与当前画面。琥珀色显示框内变化，蓝色显示框周围变化。印出的帧号是当前画面。印样在每一侧选出最大的正领先量，即便在常规采样之间也是如此；从不领先的一侧没有行。HTML 播放器中的同一组配对可以跳到精确画面，并向左步进查看前一帧。对应帧号见 `zones.frames`。研究视觉成因：一次覆盖全场的擦除与一个词进入聚焦，都可能在框内造成大变化。该测试遵循固定的屏幕空间，无法推断语言或可读性。

要测量**单个孤立的词**，选一个短区间。`--region` 给出相对所选视图的小数左、上、右、下边缘，四周给字母留一点余地。浅底深字用 `--ink dark`，反之用 `--ink light`。它最多用长边 448 像素，并测量区间内的每个位置，即便只有部分被印出。检查 `sequence.json` 中的 `ink`，其首行对应 `first`。边界是预览像素，右、下为开。中心与尺寸是**整个视图**的百分比。空选择时 `box` 为 null。任何 `touches_region` 结果都要检查是否被裁切。

估计使用 255 分之 128 的亮度阈值，选中区域内亮度相近的其他内容也会计入。彩色边缘、柔焦、新增的下伸部或另一个词都可能移动测得的中心。请在印样上核对剪影，用真实的字形边缘判断基线漂移。例如，若 x 中心在三张画面间从约 52.6 到 51.3 再到 50.7（百分比）而高度几乎不变，可试试一个完整尺寸的组合加一次短促的水平落定。在采纳这一解读之前，先检查周围的运动。

## 比较两个瞬间

在每个剪辑中各选一个可见事件。字母何时首次从入画画面中浮现？笔尖何时触及纸面？把该事件在两个时钟上都设为零。可以比较同一创作简报下的两次实验、同一影片中的两段，或你的样片与一段令人赞叹的转场。

```sh
python <S>/study.py wide.mp4 narrow.mp4 --pair 75 118 --before .45 --after .75 --out work/entrance
```

这里 `wide.mp4` 的帧 75 与 `narrow.mp4` 的帧 118 被对齐，都从零起算。每次运行用新文件夹。可以两次传入同一文件。加 `--sound` 可在存在第一音轨时包含私有的立体声摘录。源文件原地不动。该命令会创建所选画面（及可选声音）的本地副本，因此其输出不要进入版本控制或发表的作品。

要做四宫格带，加 `--views br full`，即从第一部影片取右下示例、从第二部取完整画面。两侧都可用 `tl`、`tr`、`bl`、`br` 或 `full`。每侧保留自己的源帧号，音频仍属于整条带。

打开 `work/entrance/index.html`，用方向键操作。按 **0** 回到共享时刻。先静音试，再逐条开音轨试。留意开始太晚的预备、剪辑点中途的方向变化、过早的晃动或停止太早的反应。两个镜头单独看都成立时，试试交换顺序。好的转场可能取决于观众已经学到了什么。

**把文字与其周围环境比较**。按 **D** 并在每张画面上拖动，标记两个相互独立的阅读区域，把整个动作过程中文字所需的空间都包括进来。图表随后显示每个框内发生变化像素的占比。再按一次 **D** 比较*它们周围*的变化，第三次按下恢复无标记画面。留意图例右侧的刻度。入场之后的一小段时间里，一行文字可以几乎不动，而它周围的画面快速变化。逐帧步进源画面，确认你实际能读到什么。

例如，一种剪法让名词在插图到达之前先动；另一种稍晚的剪辑让词保持不动，让图像从中穿过。对齐到你能辨认主体的第一帧。往后退一步，看是什么为你的眼睛做了铺垫。数一数每个字母浮现于画面之上用了多少毫秒。依据可读性与预期的惊喜来选择版本。参考作品的画面一笔都不要复制。

- 时间线覆盖两段摘录的重叠部分，任一文件出现新画面就步进。较慢或变速的来源可以在另一侧前进时保持不动。两个事件相差在两微秒以内且两帧都保留时，可共享一次步进。PNG 印样按阅读顺序显示配对，琥珀色边框标记起点。`pair.json` 记录相对时间、帧号、印样位置与测量值。
- 图表与可选圆点使用相邻的原生呈现，长边最多缩到 544 像素；较长的段落用更小的图像以限制内存。图表两行共用一个刻度。任一 8 位通道变化至少 22 级的像素计入。圆点显示变化像素的中心。叠化或两个相反的运动可能让它远离主体。请在原始文件中核对实际的运动边缘。
- 框在预览尺寸下吸附到六像素网格。每个百分比使用其区域内的实际像素数，包括边缘上的部分单元格。固定位置的框也会把背景变化计入。这些数值不识别字母，也不测量其速度。`pair.json` 中每个源轨道都有按帧号索引的 `tiles` 映射，从 base64 解码为每格一个无符号字节、按行优先排列。缺失条目表示未测得变化；保持不动的步进不新增条目。
- 音频读数是每个区间的峰值，包括画面保持不动的时段。循环只是听的辅助。浏览器可能跳过画面，音轨也可能落后于屏幕。声音测量与全尺寸细节请使用[复查工作流](/studio/tools#review-a-delivered-file)。
- 把比较限定在一次运动之内。工具最多接受六秒，并可能要求更小的窗口以限制内存。需要 FFmpeg、ffprobe 与 NumPy。光流跟踪对一般研究是可选项，这里不使用。

## 测量一段运动参考

可选的 [study 工具](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/study.py)以长边最多 352 像素流式读取帧，从每张画面一个包的本地影片中读取呈现时间戳。需要 Python 3.10+、NumPy 与带 ffprobe 的 FFmpeg。要光流跟踪，还需在项目环境中安装 `opencv-python-headless`。缺失时，自动模式跳过跟踪并把结果标为不可用；`--tracking on` 则强制要求它。输出请用新路径。

```text
python <S>/study.py reference.mp4 launch.mp4 --out work/movement.json
python <S>/review.py launch.mp4 --web --fps 60 --seconds 45 --edit edit.json --launch --html --out work/launch-review
```

- `changes` 列出最多八个高变化帧，彼此至少相隔 0.6 秒。邻近帧用 `--frame` 检查。每十分之一秒的测量与最近的可用画面比较。任一解码通道变化至少 22 级的像素计入。如此短的间隔可能错过整个转场。请按源节奏逐帧查看选定的接缝。
- `scale_runs` 列出若干连续的十分之一秒区间，其中较广的一组跟踪点朝单一方向放大或缩小。每个区间必须显示超过 1.4% 的变化，且累计对数幅度至少 0.073。`nearby_reversals` 列出 1.5 秒内的相反方向，包括剪辑两侧不同的变化。运动的对象可能触发它。无纹理背景或生硬的剪辑会让点跟踪失效。`tracked_fraction` 显示拟合可用的频率。把每个候选都当作邀请你亲眼看一看。
- `final_image` 估计均匀底上的可见并集。偏移是全宽与全高的百分比，向右向下为正。该估计无法识别品牌图形，也不考虑颗粒、文字、压缩与光学对齐。`quiet_tail_seconds` 从最后一次覆盖超过 0.1% 预览像素的相邻变化起测量。确认完整尺寸的标版直到最后一帧都保持居中；轻微漂移可能低于阈值。
- 配合 `--launch --edit`，可选字符串字段 `carry` 与 `motion` 描述可见的承接与主导运动。`readable` 设为该节拍内新细节首次变清晰的绝对帧。Edit 标签页会针对反复的推拉（`push`、`pull` 或 `zoom`）、不清晰的承接、过短的读感或最后一个标记显示这些注释与复查问题。图像要亲自复查。这些是你提供的观察。
- 在 **Reads** 标签页中选一行并开启 Loop，只测试你能读出文字或认出结果的那个区间。绿线显示所声明的区间。放慢验证两端，再以全速核对时长。默认它结束于下一节拍。如果文字过早变得难读，或在整个下一动作中保持清晰，请提供 `read_until`，即该清晰区间之外的首帧。要停帧到结尾就用总帧数，且必须晚于 `readable`。多个区间可以重叠。**Edit** 标签页仍循环底层动作。

下面是一个 60 fps 的紧凑示例。把对照图扩展到实际剪辑。只有素材有清晰到达点时才用 `readable`。

```json
[
  {"frame":0,"kind":"result","label":"A print comes off the press","motion":"feed"},
  {"frame":52,"kind":"copy","label":"Words make room","carry":"the printed image","motion":"reflow","readable":69,"read_until":123},
  {"frame":90,"kind":"effect","label":"The print takes the middle position","motion":"exchange","carry":"upper edge of the print"},
  {"frame":128,"kind":"action","label":"Adjust the crease","motion":"fold","feature":"Score"},
  {"frame":194,"kind":"brand","label":"The crease lands inside the mark","readable":224}
]
```

本例中，画面在帧 90 移入。两个词在帧 69 就已清晰，而画面直到帧 123 才覆盖它们。把帧 69 到 122 当作一个 0.90 s 的区间来检查，包括两个动作同台的那 33 帧。如果画面更早打断了阅读顺序，就把 `read_until` 回移到第一次打断处。
