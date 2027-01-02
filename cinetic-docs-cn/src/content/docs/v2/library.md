---
title: "动效素材库：默认词汇表"
---

# 动效素材库：默认词汇表

素材库（library）是一组成型的动画，按基准逐帧测量、逐帧构建，影片整体取用并就地改编：文字动作、转场、收尾特效、摄影机运动、产品 UI、宿主界面、物件、底面与设计预设。先从库里挑；只有库缺的才手搓一个动作，并按同一标准搓（`motion/*.md` 里的动效参考手册有配方）。

## 类别划分

每个类别在 `src/kit/library/` 下有自己的文件夹（一类一文件，以类别命名）、自己的目录文件 `src/kit/library/catalog/<category>.ts`（一件一条：它做什么、作用于什么、气质、时长、它在哪条样片带里播放；`catalog/index.ts` 负责合并）、自己的样片带（`src/films/library/Reel<Name>.tsx`，一段 segment 列表），以及自己的分册文档，写有每件素材的 props、关键数字与注意事项。这样，新增一件素材不会碰到别的类别的文件。

| 类别 | 文件夹、目录、样片带 | 收录内容 | 参考手册 |
|---|---|---|---|
| `type` | `type/`、`catalog/type.ts`、`library-type` | 把文字当事件来演：翻滚、字距推进、用瓦片或点阵拼字、一头扎进字母、弹跳／堆叠／横扫的文字、在宿主界面里敲出的一行字、干净的退场 | [library-type.md](/v2/library-type) |
| `turn` | `turns/`、`catalog/turn.ts`、`library-turns` | 让真实物件或画面穿过剪辑点并盖满全帧的接场：圆点显现、方块迸发、扩张光圈、扎进卡片、甩镜、推移、形状匹配、故障剪辑、从按钮里长出的窗口 | [library-turns.md](/v2/library-turns) |
| `fx` | `fx/`、`catalog/fx.ts`、`library-fx` | 收尾图层：扫光、光源上的辉光、跟踪标记、点阵屏、落定时的通道分离、形变方框 | [library-fx.md](/v2/library-fx) |
| `camera` | `camera/`、`catalog/camera.ts`、`library-camera` | 当作素材件的摄影机运动：推近、横移、俯冲、视差、焦点转换 | [library-camera.md](/v2/library-camera) |
| `ui` | `ui/`、`catalog/ui.ts`、`library-ui` | 按上线产品标准设计的界面素材件（层层堆起的通知、卡片扇形、展开的行、漂移到某一行的色板、看板拖拽、任务执行、被回答的提示框、聊天、设置卡片、精心制作的指针），以及每段影片 UI 都要达到的设计基准 | [library-ui.md](/v2/library-ui) |
| `host` | `hosts/`、`catalog/host.ts`、`library-hosts` | 对影片最常出现的第三方界面的忠实重建（GitHub pull request、GitHub Projects 列、双主题的 VS Code 窗口），以及设计画布应用的外壳 | [library-hosts.md](/v2/library-hosts) |
| `object` | `objects/`、`catalog/object.ts`、`library-objects` | 物件与标志：会动或被搭建起来的形状、图标、图片与标识 | [library-objects.md](/v2/library-objects) |
| `ground` | `grounds/`、`catalog/ground.ts`、`library-grounds` | 经过设计的背景，以及它们如何运动 | [library-grounds.md](/v2/library-grounds) |
| `design` | `designs/`、`catalog/design.ts`、`library-designs` | 设计预设：以类型化 token 记录的命名外观（色板、底面、字号层级与字重、圆角、阴影、描边、纹理），影片将其铺进自己的 token，每一款都在 `DesignSwatch` 上展示 | [library-designs.md](/v2/library-designs) |

## 找一件素材

`node scripts/frames.mjs library` 以表格列出所有素材件（名称、类别、用途、时长、外观）。可按 `--category`（上表第一列）、`--purpose`（`enter`、`exit`、`join`、`emphasis`、`idle`、`loop`、`build`）、`--subject`（作用于什么：`line`、`word`、`letter`、`number`、`card`、`list`、`window`、`phone`、`photo`、`frame`、`icon`、`logo`、`button`、`pointer`、`control`、`page`、`code`、`canvas`、`shape`、`scene`、`layer`、`mark`、`device`、`pattern`、`texture`、`palette`、`type`）与 `--mood`（`calm`、`bold`、`playful`、`technical`、`editorial`）过滤；一个过滤器可接多个以逗号连接的值，`--json` 则打印条目。

```
node scripts/frames.mjs library --category turn --mood calm       # a quiet join
node scripts/frames.mjs library --subject card --purpose enter    # a card that arrives
node scripts/frames.mjs library --category type --purpose exit    # a line that leaves cleanly
```

`library --show DiveInto` 完整打印一件素材：什么时候用它、注意事项、import 行、props（必选与可选，从类型读取，prop 名从不靠猜）、它的文件、所在分册与样片带帧段。`library --strip DiveInto` 从样片带渲染它的帧，合成一张静帧（16 帧）。要同时看几件素材，一个任务比多个便宜：用各素材样片带帧段里的帧号执行 `sheet --film library-<category> --frames a,b,c,...`（`library --show` 会打印帧段），即可在一张静帧里全部渲染；每个 `--strip` 都是一个独立任务。

## 怎么用它

1. **先看它动**。 单件素材用 `library --strip <Name>`；每个类别的样片带会带着名字播放每一件：
   `node scripts/frames.mjs render --film library-turns`（另有 `library-type`、`library-fx`、`library-camera`、
   `library-ui`、`library-hosts`、`library-objects`、`library-grounds`、`library-designs`），快速浏览可用 `sheet --film library-ui`。由 `new-film.mjs` 创建的项目已注册全部样片带。
2. **按叙事挑选；素材库是默认选项**。 在 `BEATS.md` 的 Devices 块里，为每个接场、每个文字动作、每个 UI 动作写明背后的素材件（`- join 3: DiveInto into the rota card (carry the subject)`），或写明为何无一合用（`- join 5: hand-built, the receipt tears along its own perforation`）。一件素材凭什么入选，凭的是那一刻叙事需要什么，而不是因为它在样片带里。`frames.mjs check` 会打印影片源码导入了多少已编目素材、每件被放置多少次，一件都没导入时打印 LOOK 行，某件文字或转场素材被放置超过两次时也打印一行。
3. **改编，不要粘贴**。 每件素材按帧完全确定，并以 props 接收内容、颜色、尺寸与时序：给它这部影片的真实内容（名字、数据、产品自己的界面）、它的色板与它的文字声腔，并按影片时间线 `T` 设定帧位。转场与 UI 素材还接受 `speed`。
4. **重复的要变化**。 一部影片里同类转场只用一次；一个动作至多出现两次，且第二次要有不同（[devices](/v2/film-grammar#devices)）。
5. **就地检验**。 素材件放进影片后与其他东西一样受审：它的帧条、接场测试（[film-grammar.md](/v2/film-grammar#the-join-test)）、打磨循环（[taste.md](/v2/taste#5-the-polish-loop)）。

像其他东西一样从工具包导入（`import { DiveInto, RowExpand, TrackedType } from '../../kit';`）。

## 竖幅画面里

素材件的尺寸取自画幅短边（`Math.min(width, height)`，16:9 下即高度），位置取自自身轴向，因此它在 1080 x 1920 影片里保持 16:9 的尺寸：文字尺寸、描边、圆角、瓦片、卡片、仪表与网格间距（DotWave 的仪表、TumbleLockup 与 LockupType 的默认文字、每个 UI 素材的默认 `size`、转场的模糊与描边单位、底面的间距）。刻意按轴比例取尺寸的素材（以画幅比例给出的方框：DealtStack 的卡片、BentoFly 与 FloodAway 的盒子；会出血的底面、GhostWord、PlanetRim）则需要为竖幅单独设定 props。

- 文字：参考 [1080 宽画幅的字号](/v2/type)；一段陈述用 `RiseLine maxWidth` 在一件素材内换行（一次放置，而不是一行一个 RiseLine）。
- 堆叠的行在竖排里挨得很近：RollType 的淡邻位数字（上下各 1.08 em）会压在它们上面；设 `ghosts={0}`。必须退场的横幅走侧向（`BannerPop leaveTo`），不要向上穿过上一行。
- PullReveal 的默认 `from` 2.4 是按约占 16:9 画幅宽 40 % 的卡片调校的。按卡片选它：当 `from` 等于画幅宽除以卡片宽时，近景恰好让卡片充满画幅，再大一点可把圆角推出去（1920 画幅里四分之一宽的看板卡片：4；1080 宽画幅里 270 px 的置顶卡片：4.6）；更小则两侧邻位的文字会被切边（[PullReveal](/v2/library-camera#pullreveal)）。
- 以比例给出的位置（`x`、`y` 默认在中心）留在各自轴上：当素材必须落在某一条带内时，在竖幅里用 px 定位。

## 命名规则

- **素材件**是一个导出组件，以它做的事命名（`DiveInto`、`NoticePile`、`RollType`），放在类别文件夹下的同名文件里，并带一条目录条目。只有合在一起才成立的小家族可共用一个文件；其中每个导出组件都是一件素材，各有条目。
- 与素材件配套的**辅助件**就住在它的文件里：函数用小驼峰（`dotRevealEnd`、`pointerAt`），类型用大驼峰（`TurnBox`、`MailData`）**。部件**（静态构件：表面、胶囊、头像、通知卡片）与两件素材共用的辅助件放在 `<folder>/_shared.tsx`；它们没有目录条目。跨类别共享的东西（SVG 滤镜、动作进度）放在 `library/_shared.tsx`。
- **Props** 在所有素材里同名：`at` 是首帧，`dur` 是帧数时长或 `speed`（1 即实测时序），`seed` 用于一切随机（绝不用 `Math.random`），`color` / `ink` / `ground` 分别是素材自身颜色、其上颜色与其后颜色，`x`、`y` 是中心（默认画幅中心），`size` 是 px 文字尺寸。旧名保留，常用名并列：`Pointer` 与 `GitHubPullRequest` 在 `start` 旁接受 `at`，`BlockBurst` 在 `edge` 旁接受 `color`，`GrowIris` 在 `rim` 旁，`WindowOpen` 在 `surface` 旁。
- **任意画幅尺寸**。 素材件从 `useVideoConfig()` 读画幅尺寸，绝不写死 1920 x 1080，因此在竖幅影片、印样与接场图里都排布正确。
- **每个文件以同一段文件头开场**： 素材名、类别与用途、外观、关键数字与注意事项。

## 按任务挑选

从节拍要做什么出发，而不是从样片带出发。在下表找到任务，再看格子：每格点名几件素材并说明差异；`library --show <Name>` 给出其余信息，`library --strip <Name>` 让它动起来。一部影片里同一格取两件，通常已经多了一件。注意事项说明一件素材的可信程度（"仅在静帧上检验过"、"只对比过一次"、"只在半尺寸下检验过"）：依赖这类素材前，先在影片里以全尺寸渲染它的帧条。竖幅影片见[竖幅画面里](#in-a-vertical-frame#in-a-vertical-frame)，并以影片自身格式渲染帧条。

### 开场

| 开场对象 | 素材 |
|---|---|
| 产品 | `PullTilt`（贴近卡片一角，拉远并回旋：把界面当物件）；`DotCaret`（圆点变成搜索框光标：请求发出前的一刻）；`PhoneDrop`（手机带着通知落下：移动产品）；`HandleGather`（用选择手柄圈出一个名字：设计或智能体工具）；`HostType`（在产品切换环绕的同时敲出一句陈述） |
| 一句陈述 | `InkLine`（随旁白逐词浮现，安静）；`WeightLine`（逐词带字重，有力）；`CornerLine`（一行加框的字，影片论点）；`CaretFollow`（唯一那条提示框，巨大地敲出）；`GiantTruck`（切镜后一条巨字已在掠过） |
| 一件物件 | `WireTetra`（抽象：近黑底上一个想法成形）；`MarkDolly`（标志作为实体的极近景，拉远）；`BlobMerge`（两团软性 blob 合而为一：圆形标志）；`CubeSplit`（立方体裂成像素标志：方块、数据）；`SquareTunnel`（从画面上的正方形扎进纵深） |
| 一张图片 | `TilePop`（多图同现，双色转彩色）；`BentoFly`（切镜时瓦片刹车排成 bento 网格）；`PhotoPlate`（一张照片即世界，其上勾出轮廓线）；`SplitWord`（文字绕图拆分）；`RackFocus`（图片模糊而来，骤然清晰） |

### 必须立住的陈述

| 气质 | 素材 |
|---|---|
| calm | `RiseLine`（干净默认项，从遮罩后逐词浮现）；`InkLine`（词先着色再随旁白上墨）；`BlurSweep`（从左到右对焦显现：口播、缓慢、只用一次）；`GradientPass`（一道颜色从正面照亮整行：适合收尾句） |
| bold | `WeightLine`（巨大的模糊字落下收紧到字号）；`ScaleJump`（句子还没到，某个词先砸成巨字）；`BarStack`（三行文字，其中一行倒置在色条上）；`TileWord`（论证的转折点，满幅呈现）；`LightWord`（一面灯墙上的年份或数字，只此一次） |
| playful | `DropWord`（粗壮小写字母随字符弹跳入场）；`ArcToss`（一个词沿弧线抛出）；`StepWhip`（文字以 12 fps 逐级跳入）；`FaceCycle`（像素脸、衬线体，再到无衬线体）；`GatherLine`（散落的词聚拢成行） |
| technical | `ScrambleType`（错误字形锁定成词）；`DotWord`（点阵 LED，逐字敲出）；`RandomFill`（字母按打乱顺序出现）；`TrackedType`（每个字母各带一个字距框）；`TokenBlocks`（代码化作方块再变成词） |
| editorial | `CornerLine`（四个角标围出边框）；`OutlineFill`（标题先勾轮廓再填色）；`GiantTruck`（摄影机沿一条被裁切的巨字横移）；`SplitWord`（文字绕图拆分）；`LightStreak`（字幕从画面上一道光痕中诞生） |

### 文字的进场、退场、变化与标记

| 任务 | 素材 |
|---|---|
| 进场 | `RiseLine`（默认项）；`TypeHead`（逐字敲出，彩色头部随光标推进）；`WordTicker`（滚动条目，保留末尾几个词）；`GatherLine`（碎块聚拢成行）；`HingeWord`（一个词在槽位里翻起） |
| 退场 | `CutAway`（整词从一端切走）；`SlideOff`（拖尾滑出，进入同向运动的镜头）；`BlockOut`（一行字宽的色块盖住它或干脆合拢）；`ClipExit`（一件物件横穿并裁掉字母）；`EatSquares`（名字被吃进一列方格，方格继续引路） |
| 原地变化 | `LetterRewrite`（字母退场，下一个词升起）；`HingeWord`（向后翻倒，下一个词翻起）；`ScrambleType`（带括号，滚动到下一个词）；`StampHop`（一种转场：方框沿线跳行，新词在框下） |
| 标记 | `MarkPhrase`（短语背后的高亮或下划线）；`BlobKnock`（粗体字下一团模糊色块，字母转白）；`GlyphSheen`（光穿过巨大的点题词）；`TagSlap`（标签牌拍在一个词上）；`PenMarks`（手绘圈、环或箭头指向某物） |
| 行内图片 | `InlineChip`（句子里的一枚图片芯片展开）；`PartStack`（槽位里一小簇图片）；`DealtStack`（照片卡被发进空隙，扇形展开）；`SlotSwap`（一张卡越切越快，尺寸各异）；`ChipBloom`（一种转场：芯片展开成下一个场景） |

### 接场：按它携带的东西

接场类别见 [film-grammar.md](/v2/film-grammar#joins)；每件转场素材的 `use` 都以它携带什么开头。

| 携带物 | 素材 |
|---|---|
| 物件 | `DiveInto`（摄影机扎进卡片、窗口或图片）；`FaceDive`（穿过 diagram 中承载下一场景的一面）；`ChipBloom`（句中图片芯片展开成画面）；`MorphBox`（同一表面改变形状：胶囊、卡片、窗口）；`DotReveal`（下一场景以圆点从一个小物件中胀出） |
| 按压（因果） | `WindowOpen`（被按的按钮长成它的窗口）；`GrowIris`（按钮或卡片长成它许诺的场景）；`SendLaunch`（发送，然后应用窗口在暗切中引入）；`BlockBurst`（图标以方块单元迸裂成它的世界） |
| 正在阅读的行 | `DotIris`（从两个词之间的空隙张开）；`CrossFall`（下一个标题落在刚才那行字的位置）；`StampHop`（方框跳行，只有词在变）；`StepTear`（纸张逐级撕开，一撕一个词）；`PushApart`（那行字被撑开，露出物件） |
| 一个形状 | `ShapeMatch`（两个场景里同一形状在移动）；`CollapsePill`（一行收成它所启动任务的胶囊）；`LensIris`（两片圆盘合拢又张开一枚镜头）；`SquareTunnel`（画面上的正方形变成同心环，再变成底面）；`PlateSqueeze`（一片色场压进应用图标底板） |
| 一片色场 | `PixelStair`（下一层底面以旧画面的色调逐格到来）；`FrameCollapse`（画面收成品牌色场上的一块面板）；`BlockOut`（一行字宽的色块盖住画面）；`TiltLift`（下一层底面在升起的卡片背后涌上）；`PixelIris`（一圈像素落到品牌场景上） |
| 运动 | `VelocityCut`（速度逐帧翻倍，下一镜刹车）；`WhipGate`（带两帧闸门的甩镜，单一底色）；`Shove`（旧场景被成条推走）；`SlideOff`（一行字滑出，进入同向运动的镜头）；`TiltScroll`（一页纸冲上进剪辑点） |
| 一层驻留 | `TileFlood`（物件不动，底面涌来）；`ExposureRamp`（同一世界在移动的摄影机下变亮）；`FloorTilt`（一行字下的地面倾斜成地板）；`PullReveal`（物件不动，摄影机拉远露出它的世界） |
| 什么都不带：随音乐硬切 | `GlitchCut`（画面碎裂几帧，只一次）；`Interleave`（新旧逐帧交替，用的是旧场景自己的素材）；`StampHop`（方框踩着节拍跳行）；`BackdropSwap`（背景在驻留的手机下方每五帧硬切） |

### 展示产品运转

| 动作 | 素材 |
|---|---|
| 输入 | `TypeHead`（逐字敲出，带彩色头部）；`CaretCam`（切进输入条，跟随光标）；`HostType`（同一句陈述横跨多个宿主敲出）；`TokenBlocks`（代码以方块长出）；`VSCodeWindow`（代码在真实编辑器里写出） |
| 发送 | `PromptAnswer`（已发送，文字飞进气泡，答复长出）；`SendLaunch`（发送动作启动下一个窗口）；`ChatThread`（窗口里的对话）；`PhoneDrop`（手机上发出一条回复）；`RingBurst`（那一次按压，一圈圆点） |
| 列表 | `PickList`（色板漂到某一行）；`TaskRun`（带 spinner 的行收拢成勾）；`RowCool`（日志里的动词冷凝成墨色）；`FeedRush`（信息流涌来，停在某一行）；`StepList`（分类的阶梯式轮播） |
| 卡片展开 | `RowExpand`（一行展开成它的消息）；`BannerPop`（横幅从图标里长出）；`CardFan`（卡片扇出它的兄弟卡）；`WindowOpen`（一次按压开出一个窗口）；`MorphBox`（胶囊变卡片再变窗口） |
| 状态变化 | `ActionMorph`（按钮变成进度条和一个勾）；`ToggleSwitch`（一个开关）；`ValueSlider`（一个值被拖动）；`SettingsCard`（三个控件依次切换）；`GitHubPullRequest`（检查跑完，merge 把它染紫） |
| 指针动作 | `Pointer`（任何按压、拖拽、悬停的默认项）；`Cursor3D`（柔和 3D 世界里的挤出光标）；`FileDrop`（用钟摆送进一个文件）；`BoardDrag`（把卡片提进另一列）；`SelectFrame`（在画布上拖出选区） |
| 同时发生许多事 | `NoticePile`（一条通知，然后更多、更快）；`CalendarWave`（一周在波纹中填满）；`SkeletonSweep`（骨架条扫成一个完整答案）；`LinkPanel`（来源汇入同一块面板）；`FractalPull`（一个进程变成一片无数个） |
| 产品在运转 | `ShimmerText`（带掠过光带的状态行）；`StepScan`（网格逐行读取）；`CellStack`（有个性的 loader）；`DotWave`（语音或信号化作电平表） |

### 其他产品与集成

| 任务 | 素材 |
|---|---|
| 一句话带出的集成 | `HubPill`（文字追加进胶囊，每件工具一枚 tile）；`ChipRoll`（句中的芯片在各工具间滚动） |
| 一整套工具 | `GhostFill`（幽灵槽位围绕一个标志取得颜色）；`OrbitRing`（tile 沿椭圆环绕产品）；`SpiralFan`（卡片从一物沿螺旋扇出）；`DepthField`（带纵深的芯片向中心围拢）；`PillBurst`（工具太多，然后全部坠落：问题节拍） |
| 它们的真实界面 | `GitHubPullRequest`、`GitHubIssueColumn`、`GitHubIssueCard`、`VSCodeWindow`、`VSCodeNotice`（忠实重建）；产品自己的画布用 `CanvasChrome` 配 `DotCanvas` |

### 一个数字

`RollType`（末位数字整步滚入：年份、版本）；`StatCount`（玻璃质感统计卡在图片上计数：成本或规模）；`LightWord`（灯墙上的一串数字，响亮，只一次）；`FeedRush`（信息流涌来的同时读数狂奔）；`LinkPanel`（总数从来源处不断累加）。

### 图片

只在影片里真的有图片时用：用户自己的，或产品内容，且过了[图片基准](/v2/motion-imagery#house-rules)。以下没有一件能把库存照片变成底面。

| 任务 | 素材 |
|---|---|
| 多图同现 | `TilePop`（瓦片逐一弹出，再一条缎带）；`BentoFly`（切镜时瓦片刹车排成网格）；`BlockPrint`（拼贴自己印出来，从粉彩色块到照片）；`DiagonalStream`（一个词背后的两条卡片带）；`CurlRing`（一行图片卷成旋转圆环） |
| 单图处理 | `PhotoPlate`（满幅出血，勾轮廓线，重新调色）；`SliceShift`（切成条带并下滑错位）；`GradeResolve`（逐格渐变映射：产品在读图）；`PixelatePortrait`（碎成像素标志）；`RackFocus`（由糊转锐） |
| 一个产品多处出现或持续运转 | `BackdropSwap`（驻留的手机，世界在其背后切换）；`FourUp`（四块面板各放各的循环）；`RowTrack`（摄影机横移跟拍一排作品） |

### 物件与 3D 实体

| 任务 | 素材 |
|---|---|
| 实体 | `MarkDolly`（标志作为挤出实体，拉远）；`WireTetra`（线框四面体被玻璃填满）；`CubeSplit`（等距立方体裂成像素标志）；`Cursor3D`（挤出的光标）；`PullTilt`（平面卡片在透视中转身） |
| 会搭建的平面物件 | `DotRing`（圆点飞成一个环：一次连接达成）；`BlobMerge`（blob 融合成标志）；`CellStack`（方块堆成 loader）；`DotWave`（一个点展开成电平表） |
| 环绕中心悬挂之物 | `OrbitRing`（一圈椭圆上的 tile，前后都有）；`CardDrift`（卡片在不同深度向外漂移，安静）；`DepthField`（芯片到来、漂移，随一次推送飞出）；`SpiralFan`（一副卡牌在旋转螺旋上扇开） |

### 摄影机运动

| 运动 | 素材 |
|---|---|
| 推近 | `DiveInto`（转场：扎进物件）；`CaretCam`（切进输入条，跟随光标）；`RackFocus`（缓慢推近下模糊的到访骤然变锐）；`LensBulge`（透过一枚镜头看整个段落） |
| 拉远 | `PullReveal`（一次硬拉露出全貌）；`PullTilt`（拉远并绕卡片回旋）；`MarkDolly`（离开实体标志）；`PlanetPull`（网格地板拉成一颗行星）；`FractalPull`（一个网格拉成一片无数个） |
| 横移 | `RowTrack`（沿一行侧移，逐渐减速）；`TiltScroll`（一页倾斜的页面滚过）；`GiantTruck`（沿一条巨字横移）；`CaretFollow`（锁定巨型提示框的光标） |
| 进入一处 | `FloorTilt`（地面倾斜成俯视的地板）；`IsoFloor`（海报色场倾斜成等距视角）；`ExposureRamp`（暗的世界转成亮的世界） |

### 收尾特效

| 类型 | 素材 |
|---|---|
| 光 | `LightSweep`（一道光带横穿表面一次）；`GlyphSheen`（光穿过巨大的字）；`Bloom`（暗底上光源发光）；`GlowBars`（彩光穿过某物背后的棱纹玻璃） |
| 冲击 | `ChromaHit`（落定时通道分离两帧）；`RingBurst`（按压处炸出一圈半调环）；`BackdropFocus`（到访物背后场景变软） |
| 屏幕 or 手作 | `DotScreen`（透过 LED 点阵或半调网点看）；`LensBulge`（一段画面罩上一枚桶形镜头）；`Stepped`（二拍一格，定格动画步进，带颗粒）；`FrostEdge`（滚动栏上的磨砂条） |
| 分析感 | `TrackOverlay`（运动物体上的跟踪框）；`CornerHunt`（取景框绕一个短语搜索）；`PenMarks`（手绘标记指向某物）；`DriftField`（许多微小信号聚拢） |

### 底面与外观

设计预设是外观；它的 `groundPiece` 是与之配套的底面，它的 `moves` 是运动方式契合的素材件（[library-designs.md](/v2/library-designs)）。

| 预设 | 底面 | 契配的文字动作与素材 |
|---|---|---|
| `Drafting` | `HairlineGrid` | `MarkPhrase`、`SelectFrame`、`BlockBurst`、`CornerLine` |
| `Blockprint` | `IsoFloor` | `TileWord`、`CubeSplit`、`BlockBurst`、`EatSquares` |
| `Nightdesk` | `TechGrid` | `ScrambleType`、`TrackOverlay`、`GlitchCut`、`RandomFill` |
| `Ember` | `PlanetRim` | `RiseLine`、`Bloom`、`ChipBloom`、`GlowBars` |
| `Gallery` | `PhotoPlate` | `DealtStack`、`GrowIris`、`BlobMerge`、`InlineChip` |
| `Quiet` | `GhostWord`（或平坦舞台） | `InkLine`、`ScaleJump`、`PromptAnswer`、`PartStack` |
| `Cream` | `OrbitLines` | `RiseLine`、`Pointer`、`WindowOpen`、`TypeHead` |
| `Folio` | `HairlineGrid`（细网格） | `ScaleJump`、`FaceCycle`、`SelectFrame`、`OutlineFill` |
| `Pixel` | `DotLattice` 或 `HalftoneField` | `DotWord`、`LightWord`、`DotScreen`、`DotReveal` |
| `Sketchbook` | `CuttingMat` | `DealtStack`、`TilePop`、`Stepped`、`PenMarks` |
| `Cobalt` | `CobaltArcs` | `NoticePile`、`FeedRush`、`VelocityCut`、`StatCount` |
| `Frost` | `PhotoPlate` | `PromptAnswer`、`WindowOpen`、`GrowIris`、`BackdropFocus` |
| `Tray` | 一片平坦灰域 | `GhostFill`、`TilePop`、`LockupType`、`HingeWord` |
| `Shout` | `HairlineGrid`（坐标网格） | `ScaleJump`、`BarStack`、`PushApart`、`TagSlap` |

### 奇观

那些永远做不成幻灯片的镜头（[film-grammar.md](/v2/film-grammar#spectacle)），从影片一路携带的母题上启动：`SquareTunnel`（从一个正方形扎进层层纵深）；`PlanetPull`（强色天空下地板长成行星）；`SpiralFan`（产品触及的一切沿螺旋迸出）；`CurlRing`（图片卷成一个向内坍缩的环）；`DotDive`（一个字母变成摄影机穿行的点阵场）。

### 片尾字标

| 收在 | 素材 |
|---|---|
| 标志之后是名字 | `LockupType`（默认项：名字逐字母落在标志旁）；`TumbleLockup`（彩色应用 tile，字母翻滚：消费级应用）；`ConstructType`（名字敲进一个带手柄的方框：工具类） |
| 一个被搭出来的标志 | `MarkCondense`（从蓝图里凝聚）；`PixelMark`（方块试错拼装）；`CubeSplit`（从一个立方体）；`BlobMerge`（从两团 blob）；`MarkDolly`（离开实体） |
| 一片携带的色场或图片 | `PlateSqueeze`（品牌色场压进图标底板）；`PixelatePortrait`（一张照片变成像素标志）；`PixelIris`（一圈像素落到字标上）；`PlanetRim`（名字下方升起一道行星边弧） |

### 跨类别的近邻

六位 builder 分头造出了这些类别，所以有些素材做的事几乎一样。一对里只用一件，绝不在同一部影片里都用，按下面这张表挑：

| 素材 | 何时用哪件 |
|---|---|
| `CaretFollow`（type） / `CaretCam`（camera） | `CaretFollow`：提示框本身就是镜头：从一开始就巨大地敲出，行的开头正离开画幅；`CaretCam`：提示框起于产品自己的小输入条，且视角必须切回它 |
| `FloorTilt`（camera） / `IsoFloor`（ground） | `FloorTilt`：一行字下的平坦地面变成透视地板，俯视并旋转；`IsoFloor`：海报色段落（`Blockprint`）需要等距地板，瓦片平坦、不带透视 |
| `PushApart`（type） / `DotIris`（turn） | `PushApart`：行中空隙撑开，露出完整的产品物件；`DotIris`：空隙撑开成一整个下一场景，那行字被带进其中 |
| `InlineChip`（type） / `ChipBloom`（turn） / `SlotSwap`（object） | `InlineChip`：芯片留在句子里；`ChipBloom`：芯片的图片变成下一场景；`SlotSwap`：槽位里的图片就是证据，越切越快 |
| `PartStack`（type） / `DealtStack`（object） | `PartStack`：行内一小簇松散的小图片；`DealtStack`：卡片一张张叠发，扇形展开并推开文字 |
| `TrackedType`（type） / `TrackOverlay`（fx） | `TrackedType`：词本身就是被跟踪的主体；`TrackOverlay`：跟踪框叠在运动的画面或物件之上 |
| `DotWord`（type） / `DotScreen`（fx） / `DotLattice`（ground） | `DotWord`：短词以点阵敲出；`DotScreen`：任何词或图片透过点阵看；`DotLattice`：底面本身就是点阵材料 |
| `FrameCollapse`（turn） / `PlateSqueeze`（object） | `FrameCollapse`：一个章节收束：画面缩成面板，其上文字仍可读；`PlateSqueeze`：品牌色场压进应用图标，用于片尾字标 |
| `GrowIris`（turn） / `PixelIris`（object） / `DotIris`（turn） | `GrowIris`：平滑形状从被按之物长出；`PixelIris`：像素环落到品牌场景上，数字感；`DotIris`：圆点从行内一点按恒定比例张开 |
| `MorphBox`（fx） / `CollapsePill`（turn） / `ActionMorph`（ui） | `MorphBox`：同一表面逐级长大成窗口；`CollapsePill`：一行收成它任务的胶囊；`ActionMorph`：按钮变成自己的进度条 |
| `DepthField`（camera） / `CardDrift`（object） / `OrbitRing`（object） | `DepthField`：芯片到来、漂移，随推送离去；`CardDrift`：一行字驻留时安静的向外漂移场；`OrbitRing`：tile 环绕一个中心物件 |
| `PlanetPull`（camera） / `PlanetRim`（ground） | `PlanetPull`：运动本身：地板拉远成行星；`PlanetRim`：驻留底面：名字下方升起一道边弧 |
| `StepScan`（fx） / `CellStack`（object） | `StepScan`：一行字旁的小网格逐行读取；`CellStack`：方块在一行字下堆成 loader |
| `CornerHunt`（fx） / `CornerLine`（type） / `SelectFrame`（ui） / `HandleGather`（ui） | `CornerHunt`：角标绕驻留短语搜寻；`CornerLine`：角标在成行过程中围出边框；`SelectFrame`：画布上拖出选区；`HandleGather`：手柄锁上敲出的名字 |
| `RackFocus`（camera） / `BackdropFocus`（fx） | `RackFocus`：主体自身完成对焦；`BackdropFocus`：到访物背后的场景变软 |
| `GlowBars`（fx） / `PlanetRim`（ground） | `GlowBars`：驻留之物背后的彩光；`PlanetRim`：黑底上名字下方的暖色边弧 |
| `TaskRun`（ui） / `RowCool`（ui） | `TaskRun`：卡片里的步骤逐项打勾；`RowCool`：日志里的动词显示每一步的类型 |
| `BlockOut`（type） / `StampHop`（turn） | `BlockOut`：一行字宽的色块盖住画面或合拢：退场；`StampHop`：方框沿行跳进并换词 |

## 如何新增素材

builder 新增一件素材，恰好只碰五个文件，全部属于它自己的类别，别的一概不碰（不碰共享文件，不碰注册表：每个类别的文件夹、目录文件、样片带与文档都已存在并已注册）：

1. **素材文件**，`src/kit/library/<folder>/<Name>.tsx`（设计预设：`designs/<Name>.ts`）；
2. **所在文件夹的 `index.ts`**，加一行 export；
3. **目录文件**，`src/kit/library/catalog/<category>.ts`，追加一条条目；
4. **样片带的 segment 列表**，`src/films/library/Reel<Name>.tsx` 里的 `SEGMENTS`，追加一个 segment（demo 放在同一文件里它旁边）；
5. **它的文档**，`references/library-<category>.md`：写它手写的段落；`node scripts/library-docs.mjs` 会在同一文件里生成表格。

核对清单：

- [ ] **从源片帧条实测**。 `frames.mjs strip <source.mp4> --at <s> --dur 1.5 --fps 30` 对着动作量；写代码前先把数字写下来（时长、距离、曲线、尺寸）。
- [ ] **搭建**在素材文件里，以文件头开场，用通用 prop 名，尺寸取自 `useVideoConfig()`，随机必须带 seed；从所在文件夹的 `index.ts` 导出。类别内两件素材共享的辅助件放进 `<folder>/_shared.tsx`（类别自己的文件）。
- [ ] **与源片帧条并排对比**（同样的帧、同样的缩放），直到吻合。
- [ ] **追加样片带 segment** 到 `SEGMENTS`：`{ name: '<Name>', from: <the last segment's from + dur>, dur: <its length>, render: <its demo> }`，demo 用真实内容。
- [ ] **追加目录条目**到 `catalog/<category>.ts`：name、category、purpose、subject、mood、frames、一句摘要、何时使用、注意事项，以及带 segment 帧段的 `reel: { film, from, to }`（`to = from + dur - 1`）。
- [ ] **接场图每一帧都干净**（若它跨越剪辑点，`frames.mjs joins --film <reel> --at <frame>`）：新场景落定后旧场景不留残影，也不晚一帧；它的帧条也要干净（`library --strip <Name>`）。
- [ ] **`node scripts/library-docs.mjs`** 生成分册文件的表格；在同一处加上它手写的段落（props、数字、注意事项、`tsx` 代码块里的一行用法）；`library-docs.mjs --check`（目录、导出、segment 与文档一致）、`library-props.mjs --check`（用法行里的每个 prop 都存在）与 `npx tsc --noEmit` 都要过。

新增一个 subject、purpose 或 mood 取值是这些文件之外的唯一例外：把它加进 `src/kit/library/catalog/types.ts` 的类型里（check 会点名它）。
