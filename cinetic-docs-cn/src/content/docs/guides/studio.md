---
title: "Studio 实战指南"
---

# Studio 实战指南

[安装 Cinetic v3](/#install-studio) · [示例](/#try-a-brief) · [研究发布影片](/examples/launch)

下文命令假定你已经克隆了仓库。制作影片时，请使用你手中 Studio 文件夹副本的路径，并把输出保存在一个独立的项目里。

## 文件夹里有什么

| 做什么 | 从哪里入手 |
| --- | --- |
| 把发布影片、说明影片或片头字幕序列里的文字变成视觉动作 | [图形叙事](/studio/motion-design) 与 [graphic.py](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/graphic.py) |
| 在字形绘制展开的同时让实拍动作保持对位 | [透过文字播放素材](/studio/tools#play-footage-through-type) |
| 把一个选区、轮廓或图像变成主动的转场 | [九种特效](/studio/effects) |
| 找出剪辑中最迟缓的时段，并比较两个版本 | [节奏复查](/studio/effects#review-the-weak-seconds) |
| 为一部原创发布影片确立视觉创意，并执导要求最高的转场 | [发布执导](/studio/launch) |
| 锚定一组词，让短语围绕共同基线生长，或就地改变一个数值 | [动态字形](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/kinetic.py) |
| 测量运动中的文字，对齐矢量轮廓，摆放完整的标识 | [Motion](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/motion.py) |
| 检查本地影片的源节奏、尺度变化和最后一帧画面 | [影片研读](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/study.py) |
| 在产品总览中选一个故事，把真实能力串联起来 | [执导](/studio/directing) |
| 把真实的选区、图像边界或实测的瞬态带进下一个镜头 | [文字与特效](/studio/type-and-vfx) |
| 检查真实字体，排好一行安静的文字，塑形原生控件，并稳定变化的数值 | [Lettering](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/lettering.py) |
| 试听配乐，为录音编索引，找出起音，剪出乐句，并保留署名信息 | [Sound](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/sound.py) 与 [Rhythm](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/rhythm.py) |
| 让一段可听见的频带驱动一个局部手势或带阻尼的物理响应 | [由录音驱动的运动](/studio/type-and-vfx#let-a-sound-move-one-part) |
| 在响度对齐的前提下比较配乐，检查单声道，或在画面保持不变时只看特效 | [试听室](/studio/tools#listen-against-one-picture) |
| 匹配一个镜头运动，揭示图层的局部，在等响度下比较音乐，续接渲染并做母带处理 | [Stage](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/stage.py) |
| 把计划好的剪辑与解码画面对照，循环一个节拍，并检查全尺寸细节 | [Review](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/review.py) |

全片使用克制的无衬线字体。让文字在变化中承担一个物理角色。字体辅助工具会检查字族线索、声明的字重、字宽和可见轮廓。请按实际尺寸检查结果。

## 打开一份习作

在浏览器中打开已安装文件夹里的 [studies.html](/studio-assets/studies.html)。它离线即可运行，不需要 Python 或 FFmpeg。用 **1** 到 **4** 在 Palette、Time zones、Undo 和 Stagger 之间切换。在 Stagger 里，停在帧 350，用四种不同的延迟尝试同一个动作。空格键播放或暂停。用方向键逐帧步进，或从列表中挑选一幅画面。选择 **Type only** 或 **Artwork only**，看看每个图层如何赢得自己的位置。[试试这些帧](/studio/motion-design#try-the-live-studies)。

要导出一份习作，可以[按帧号渲染一个 Canvas 影片](/studio/tools#export-a-canvas-by-frame)。对于新的浏览器影片，同一接口也接受自定义绘制函数。用整数时钟稳住一个剪辑点，再用小数时钟让运动从其中显露出来。

## 试一行自己的文字

打开 [Phrasing](/studio-assets/phrasing.html)。用 `|` 拆分一行短句，再用 **Add sound** 把它配上一段人声或一个节拍来试听。设定起始时间，保存一次试拍，然后调整文字多快让出空间。在输入框之外按 **A**，可以比较同一时刻。用 **Save HTML** 得到一段独立的 2.5 秒镜头，墨迹已直接烘焙进去；或用 **Copy Python** 复制可编辑的文字。保存下来的镜头可以直接放进 Canvas 渲染器。音频请单独混音。[设定字体并画出你的那一行](/studio/tools#time-a-single-line)。

## 让一个问题动起来

从一个具体的变化开始。如果观众需要比较颜色，就把颜色从句子里拿出来，用在那次比较上。如果一段录音里的停顿可以删掉，就让词与词之间的空隙展开成真正的静默。

这部无声的[色彩习作](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/graphic_study.py)在问题、两个样例以及转场的一部分上使用了同一套字形绘制。请使用你有权使用的常规（regular）或中等（medium）字重无衬线字体。生成缩略印样需要 NumPy、skia-python 和 uharfbuzz；导出 MP4 再加 FFmpeg 与 libx264。请选用未使用过的路径。

```sh
python skills/cinetic-studio/scripts/graphic_study.py --font "fonts/Medium.ttf" --sheet out/Blue.png
python skills/cinetic-studio/scripts/graphic_study.py --font "fonts/Medium.ttf" --movie out/Blue.mp4 --height 540 --samples 2
```

阅读这份[带时序的拆解](/studio/motion-design#watch-a-complete-example)。试着把比较往后挪六帧。哪一帧最先让人看清两个样例来自同一个词？从那一帧量到下一次语义变化。只要不破坏比较本身，画面里的第二个事件可以在这一窗口内启动。

面对真实的创作简报，写一段全新的文案，并从工具箱里挑出能让它动起来的最小组合。一条移动的基线、一个干净的剪辑点，加上两个词的精心摆放，也许就够了。

## 跟随一个决定

[Threadway](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/launch_study.py) 是一个虚构应用，它在对话中找出决定、打开原始消息并分派后续事项。它的 14 秒无声发布影片让一段对话贯穿全部三处变化。先看缩略印样，再把动态版本放到手机宽度下看一遍。你能看出 Sam 需要做什么、又是谁提出的吗？

```sh
python skills/cinetic-studio/scripts/launch_study.py --font "fonts/Medium.ttf" --sheet out/Threadway.png
python skills/cinetic-studio/scripts/launch_study.py --font "fonts/Medium.ttf" --movie out/Threadway.mp4 --height 540 --samples 2
```

依赖与色彩习作相同。选一款 p 和 P 带单一闭合字碗的常规或中等字重无衬线字体。图形都写在源码里。试着换一款字体，并逐帧走过[故事的各个转场](/studio/motion-design#direct-a-launch-with-several-features)。对话还贴合吗？注意看头像移过名字的首字母。横越元素会移开，为量准的墨迹腾出空间，人像也包括在内。`--samples` 选项控制运动帧上的最大曝光次数。想快速出样就保持 1，想检查运动模糊就调大它。

## 运行特效工具箱

开放式简报的时长由素材本身塑造。[特效工具箱](/studio/effects)在原创测试底板上提供九种操作。可以用一个选区推进新图像，在两个形状之间转移墨迹，或让几个实例从一条稳定的线后面穿过。离线特效播放器需要 NumPy 和 OpenCV。按数字键选择一种动作，然后逐帧走过它标出的三个时刻。导出 MP4 再加 FFmpeg。这些命令会在当前目录创建新的输出。

```sh
python skills/cinetic-studio/scripts/fx_preview.py --html moves.html
python skills/cinetic-studio/scripts/fx_preview.py --sheet FX.png --movie FX.mp4
python skills/cinetic-studio/scripts/tempo.py rough.mp4 --out pace.json --tail 1.2
```

最后一条命令接收你的粗剪。它会找出视觉活动偏低的时段和一段反差强烈的区间。先看完每一段，再决定要不要收紧剪辑。这些度量只描述运动，艺术判断留给剪辑者。

### 更多面向发布影片的工具

- 用编号的缩略印样[按源帧率研究一个手势](/studio/tools#read-every-other-frame)。加上 `--html` 可以播放抽样画面、标出可读区间，并循环播放一次转场。把四合一的印样条拆成独立镜头。在[并排播放器](/studio/tools#compare-two-moments)里，沿每一行画一个框，再按 **D** 对比文字与其周边的运动。
- [绘制一段带纹理的笔触](/studio/graphic-tools#draw-part-of-a-textured-stroke)，保留手绘的时间感。让同一份素材[展开成一条可编辑的条带](/studio/graphic-tools#unroll-a-painting-into-a-control)。
- [给文字一个落脚之处](/studio/type-and-vfx#one-place-to-read)。比较三种在不发生大幅排印跳变的情况下补入一个想法的做法。从一行开始，保持基线不动，让下一个细节在它让出的空间里成形。
- 在手机尺寸下[检查背景的变化](/studio/type-and-vfx#keep-a-line-clear-at-a-change-of-ground)。把同一画面带词与不带词各看一遍，抓住在掠过的高光里消失的字母。
- 从产品的某个特性出发[建立一条视觉规则](/studio/launch#develop-one-visual-rule)。想清楚这条规则如何在排印、物理特效与真实产品状态之间迁移。
- [让一段录音塑造画面](/studio/launch#let-a-recording-change-the-picture)。挑选一个富有表现力的动作、一个反差鲜明的声音、一次间歇和一个有着落的结尾。离线素材清单收录了 Bach、Borodin、Mendelssohn、Mozart 与 Smetana 的演奏，另有新的影片提示音乐、实地录音和乐器采样。
- 在浏览器中[比较完整的混音](/studio/tools#listen-against-one-picture)。在同一个剪辑点上切换版本，带一个引导头重放乐句，检查单声道声像，准备好后再显示录音名称。

### 让文字担纲主角

- 从可见的文字出发[执导发布影片](/studio/launch)。比较通往一个具体承诺的三条路线，想清楚每个镜头里什么在动，并决定观众在哪里需要一点阅读的时间。
- [塑造一个短语](/studio/type-and-vfx#active-typography)，并决定哪些字组必须移动。`kinetic` 模块提供拆分、滚动交换、选择性聚焦、[剪影之间流动的墨迹](/studio/type-and-vfx#let-one-stroke-open-into-letters)以及一次局部像素处理。
- [把字形绘制带入画面](/studio/graphic-tools#let-the-line-follow-the-subject)。试一行按刚性字组沿曲线排布的文字，再与同一行文字印在弯曲图像上的效果比较，看看全速播放时哪一个让语义更清楚。
- 比较一个词在三种半径下与色浪相遇的效果。用[墨迹打样](/studio/graphic-tools#paint-moving-ink)检查哪些细小笔画能留存下来。
- 在移动的基线上[重写一个句子](/studio/graphic-tools#rewrite-a-line)，[改变一个词的字重](/studio/graphic-tools#let-pressure-change-one-word)，或在选定的转角处[让两条轮廓相互匹配](/studio/graphic-tools#give-a-stroke-another-job)。一个文本光标可以在第一个音节上变成播放按钮。要处理细部，可以直接从一个词出发[画出划痕或提起颗粒](/studio/effects#leave-a-trail)。
- 围绕一条固定的短语[重排一组内容](/studio/graphic-tools#move-a-collection-around-the-read)。为字母预留一块区域，把真实图像移到量好的位置，并检查各帧之间是否重叠。
- 渲染之前先[排练文案](/studio/tools#read-the-script-on-its-own)，用 `review.py --plan edit.json --seconds 45 --fps 60`。核对确切措辞、阅读区间和间隙。加上 `--html` 可以配着本地配乐播放一次[带时序的排练](/studio/tools#play-the-words-before-there-is-a-movie)，或在多份方案之间比较语言。导出之后，在本地复查播放器里打开 **Script**，按真实剪辑的节奏试试 **Words only**。

### Studio 的其他工具

- `motion.row` 让实测文本与实时图像居中。`motion.exchange` 在剪辑点之前打开空间。`motion.contour` 匹配两条轮廓上选定的点。[motion.imprint](/studio/tools#let-the-tip-leave-the-mark) 在运动尖端接触表面的确切位置留下印记。一份[完整示例](/studio/tools#choreograph-a-line-and-a-change-of-shape)涵盖运动、遮罩与最终的标识组合。
- `study.py` 会指出值得复查的帧，并可选地对大幅尺度变化做光学跟踪。一份可见边界估计有助于在均匀底色上核查最终构图。
- `motion.Polyline` 按距离贴合一条画出的边。用 `motion.quad_gap` 找到运动标签贴得过近的那一帧。
- 这份[声音指南](/studio/tools)收录 18 位艺术家或乐团的 70 段音乐选段，以及 57 个声音来源。可以按音色给曲目排序，并跳过早期署名表里的链接。
- 长时间导出之前，先运行 `review.py proof.mp4 --color-only`，把第一张已编码的 H.264 画面与容器核对。结果会说明哪些颜色字段可用。
- `review.py film.mp4 --edit edit.json --launch --html` 检查时序、重复的镜头运动、连续性与收尾标识。在一次动作变化的前后循环播放整个阅读区间。在剪辑中标记出[接近、接触与结果](/studio/tools#inspect-a-join)。**Joins** 视图会在各个剪辑点上循环这一区间。打开 **Frames** 可以全尺寸检查接触处。**Compare cut** 在两个长度相同的本地版本之间同步切换。这份[示例](/studio/tools#read-the-script-on-its-own)展示了如何标记节拍。

### 从小处着手

这套方法可以配合现有渲染器使用。随附的命令行工具需要 Python 3.10+ 以及带 ffprobe 的 FFmpeg。可选依赖请装进项目环境：`numpy` 用于时序、曝光与混音，`skia-python` 与 `uharfbuzz` 用于字形绘制，`scipy` 用于有符号距离场，`opencv-python-headless` 用于合成器、特效预览与光学跟踪。在最小化的 Ubuntu 主机上，还要包含 `libgl1 libegl1 libfontconfig1` 和一款本地无衬线字体供 Skia 使用。[示例](/studio/tools)展示了每一步如何运行。

```sh
python skills/cinetic-studio/scripts/sound.py suggest music --prefer "harp winds cinematic" --shortlist 4
python skills/cinetic-studio/scripts/listen.py --help
python skills/cinetic-studio/scripts/study.py --help
python skills/cinetic-studio/scripts/review.py --help
```

这个文件夹只包含素材线索，从不包含录音或品牌资产。请核查许可，确认产品行为，记录所有重建的部分，并把真实署名信息随影片一并交付。

## 让耳朵来选

在一个私密的工作目录里试这件事，准备两段剪齐到同一剪辑点的原创立体声混音。使用恒定帧率、从零开始的 H.264 画面。

```sh
python skills/cinetic-studio/scripts/listen.py a.wav b.wav --picture cut.mp4 --compare --speaker --out work/mixes
```

打开 `work/mixes/index.html`，用方括号键在同一时刻切换试听版本。当音乐回来时，更小的那个声音还能被读到吗？对比会给每份拷贝施加恒定增益，并核查解码后的电平。**Small speaker** 是一项限制带宽的单声道测试。交付之前请在真实设备上再核一遍。可选的[提示乐句](/studio/tools#listen-against-one-picture)会把最重要的乐句变成短循环。

## 不看简报研究一部发布影片

[观看十部 45 秒影片](https://github.com/Leonxlnx/cinetic-films/releases/tag/volume-six)，或从 **Assets** 下载一对母带。每部使用不同的配乐。其中八部用重建的界面演示真实工具，包括 2026 年 6 月版本的 Cursor。Sylloom 与 Huekin 是原创概念。

在本检出目录下做下面的练习，把两个 MP4 放在工作目录里。两条命令同样适用于你自己的影片。

```sh
python skills/cinetic-studio/scripts/study.py Descript-Word-by-Word.mp4 Slack-Huddles-Before-Noon.mp4 --first-look --out work/openings
```

只把 `01-open.png` 和 `02-open.png` 给别人看。这个产品是做什么的？他们会在什么时候用它？要在展示其余画面之前先问。把观众不得不猜的地方记下来，再到完整影片里核查那些时刻。这些抽样帮助你检验语义是否传达到位。判断时序请以正常速度观看。

## 试试时序对比

```sh
python skills/cinetic-studio/scripts/study.py Descript-Word-by-Word.mp4 Slack-Huddles-Before-Noon.mp4 --pair 1256 1223 --before .6 --after .95 --sound --out work/inside-the-word
```

打开 `work/inside-the-word/index.html`。按 **0** 跳到选定的时刻，再用方向键微调。在 *Word by Word* 里，移动的 “three” 带着整个镜头一起移动；跟着舞台光穿过那个 h。在 *Before Noon* 里，两位编辑就一张封面达成一致，它的蓝色图样填满他们选中的那个词。两个镜头都让一幅图像穿过文字。一个解释了编辑是如何工作的，另一个揭示了一个决定。切换音频来比较重音。这些节选请勿外传。

配合[更早的几部影片](https://github.com/Leonxlnx/cinetic-films/releases/tag/volume-five)，把帧 118 的 `Wefto-Sunday-Fetch.mp4` 与帧 505 的 `Kiprill.mp4` 放在一起比较。一个里，文字为那条狗让出空间；另一个里，照片坍缩成字母。每次比较请选用新的输出目录。

面对新产品，先为最难的那个时刻做出两个版本，再决定采用哪一个。在一个可见事件上对齐，比如一次翻译中第一个发生变化的字母。即便两个片段帧率不同，也可以用这个[时序对比](/studio/tools#compare-two-moments)。

## 检查独立页面

对于贡献者，`python evals/studio_browser.py` 会在一个临时的离线浏览器里打开新打包的习作集与 Phrasing 副本。它检查进度拖动、图层、布局、时序、导出 Python 代码的语法以及本地音频时钟。需要 Python 的 Playwright 包和一个本地 Chromium 浏览器。加 `--channel chrome` 可使用已安装的 Chrome，加 `--font path/to/Medium.ttf` 可试用另一款本地无衬线字体。加 `--export` 并配以 NumPy、OpenCV 与 FFmpeg，可渲染全部四张习作静帧，并在真实的 MP4 上检查时序、透明度与剪辑边界。这些测试依赖都是可选的。

## 使用 Remotion 工具包

[Cinetic 2 技能](/v2/skill)及其 [Remotion 工具包](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic/kit)仍可用于既有影片和 React 项目。安装方式、署名信息与示例见 [Cinetic 2 指南](https://github.com/Leonxlnx/cinetic/blob/95252313ff821e8c450455e13bdf013acb557369/README.md)。需要可移植的 v3 技能，请选 `cinetic-studio`。
