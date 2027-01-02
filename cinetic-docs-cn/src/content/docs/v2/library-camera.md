---
title: "素材库：摄影机运动"
---

# 素材库：摄影机运动

**用途**： 移动镜头：推近、拉远、横移，或进入一处。优先考虑 `PullReveal`（某物身在何处）、`RackFocus`（接下来要读的东西）、`RowTrack`（一行当作一个整体）、`PullTilt`（表面当作物件）与 `FloorTilt`（陈述变成场所）。不在本册：扎进物件（`DiveInto` 是[转场](/v2/library-turns)）、沿巨字横移（`GiantTruck` 在 [type](/v2/library-type)）、透过镜头看段落（`LensBulge` 在 [fx](/v2/library-fx)）。别处的近邻：`CaretCam` 与 `CaretFollow`（type）、`FloorTilt` 与 `IsoFloor`（ground）、`DepthField` 与 `CardDrift` 及 `OrbitRing`（object）、`PlanetPull` 与 `PlanetRim`（ground）、`RackFocus` 与 `BackdropFocus`（fx）相邻；见
[library.md](/v2/library#near-neighbours-across-categories)。

以成品素材呈现的摄影机运动：推近、横移、俯冲、层间视差、焦点转换。每件都包住它所移动的场景，接受 `at`、`dur` 或 `speed` 以及各项距离作为 props；它从 `useVideoConfig()` 读画幅尺寸。每件素材住在 `src/kit/library/camera/`（一件一文件，以它命名），目录条目在 `src/kit/library/catalog/camera.ts`（`category: 'camera'`），并在 `library-camera` 样片带里占一个 segment（`src/films/library/ReelCamera.tsx`）；`frames.mjs library --category camera` 会列出它们。新增素材按 [library.md](/v2/library#how-to-add-a-piece) 的清单来；下面两张表由目录生成。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [CaretCam](#caretcam#caretcam) | enter, emphasis | 80 f | 一条提示框在小输入条里逐字敲出，视角切入输入条，同样的字以巨大字号敲出，摄影机跟随光标，每敲一词跳一下，然后切回 | 影片中唯一那条需要逐词读出的提示框：产品要回答的那个请求 |
| [PullReveal](#pullreveal#pullreveal) | enter, join | 4 f | 从某物的近景硬拉远到它的全貌，唯一那帧快帧带模糊，然后继续缓缓后退 | 展示某物身在何处：信息流里的一张卡、对话串里的一条消息、桌面上的一扇窗口 |
| [DepthField](#depthfield#depthfield) | enter, exit, idle | 20 f | 一片不同深度的芯片场：它们从画外以大尺寸到来、按各自速度缩入位置，随后彼此漂开，一次推送时飞出画面边缘 | 产品连接的诸多事物（团队、工具、来源）围拢向一个中心，又离开它 |
| [FloorTilt](#floortilt#floortilt) | build, join | 13 f | 一行字所坐的平坦地面倾斜成俯视并旋转的地板，那行字躺在上面，后续物件落在上面 | 把陈述变成场所：后续物件所立足的地板 |
| [PullTilt](#pulltilt#pulltilt) | enter, idle | 11 f | 从贴近卡片一角开始，摄影机拉远并绕它回旋，卡片在透视中转开、露出页脚，然后继续漂移后退 | 把一个产品表面当作物件来介绍：撰写器、窗口、对话框 |
| [RackFocus](#rackfocus#rackfocus) | enter, emphasis | 8 f | 镜头找到它的主体：缓慢推近下画面模糊到来、骤然变锐，或画面短暂变软后重新对焦 | 观众接下来要读的屏幕或图片的到访；一次状态变化 |
| [ExposureRamp](#exposureramp#exposureramp) | join | 32 f | 不切镜，整个世界一起从石墨色变亮到柔白，同时摄影机保持移动；发光之物保持自己的颜色 | 从一个世界的暗部走到同一世界的亮部（夜景棚变成日景棚） |
| [TiltScroll](#tiltscroll#tiltscroll) | idle, exit | 60 f | 在暗底上略微 3D 转动的一页长页像海报掠过镜头般稳定上滚，随后带着纵向拖影冲进剪辑点 | 顺带展示产品做出的整个站点或文档 |
| [RowTrack](#rowtrack#rowtrack) | idle, build | 100 f | 摄影机以恒定高度沿一排槽位、卡片或年份侧移，稳定减速，让每一个轮流走到中心 | 属于彼此的一排事物（托盘、时间线、货架）作为一个长条整体呈现，而不是靠切镜 |
| [PlanetPull](#planetpull#planetpull) | join, exit | 18 f | 一片深色网格地板拉远成一颗网格行星的顶部：四角张开露出强烈的天空，受亮的边弧沉成低地平线 | 从近景的抽象地板到宏大的世界；给卡片或一行字一个可以升起的地平线 |
| [FractalPull](#fractalpull#fractalpull) | build, exit | 46 f | 一片逐行扫描的小网格向外复制，先是一个十字，然后是一片场，同时摄影机不停拉远，直到画面成为一片逐行闪烁的细密场 | 一个进程变成许多：规模化、并行工作、一支舰队 |

<!-- /library:pieces -->

## 各个运动

摄影机素材包住它所移动的场景（把场景按最终取景、满幅铺好），并从 `useVideoConfig()` 读画幅尺寸。在它内部，用普通绝对布局或工具包的 `<At>` 摆放东西；基于工具包 `<Camera>` 的素材（PullTilt）接受同样的 world。不要把一个摄影机素材再包进另一个或包进带自己 keys 的 `<Camera>`：一个镜头一个摄影机。要一个不带实测形状的普通推近、横移或环绕，工具包的 `<Camera keys>` 与 `drift()` 才是对的工具；这些素材是各自有形状的运动。

### CaretCam
一条提示框在场景上方的小输入条里逐字敲出；视角切入输入条，同样的字以巨大字号敲出，同时摄影机跟随光标（一个词之内保持不动，在每个词的起点赶上光标），然后以约 2.2x 的比例在一帧内切回宽景，输入在那里完成。
```tsx
<CaretCam text="Draft a launch plan for the spring range" at={T.type} inAt={T.type + 20} color="rgba(255,255,255,0.58)" ink="#141519" accent="#2F5BFF"><Scene /></CaretCam>
```
- 数字：每 1-3 f 一个字符（平均 2，带 seed）；首个字符后约 20 f 处切入；巨字文本占画幅高 30 %；每个词起点摄影机重新对位，把光标放到宽度的 40 %，一次临界阻尼滑动（`glide`，半衰期 3 f；0：3 f 内完成实测的追赶，65 %、90 %、100 %，然后驻留）；退路是 2.2x 下的一帧。
- 注意事项：一部影片只用一次，25-60 个字符的平实文字。要单独巨大敲出的提示框（不带输入条），用 type 库里的 `CaretFollow`。

### PullReveal
从某物的近景出发，摄影机硬拉远到它的全貌：第一帧很慢，下一帧完成几乎全部动作并在那一帧上带模糊，然后缓缓继续后退。
```tsx
<PullReveal at={T.pull} from={2.5} fx={960} fy={500}><Feed /></PullReveal>
```
- 数字：4 f 内从 2.4-2.5x 到 1x，进度 10 %、92 %、97 %、100 %；快帧上模糊至 14 px；随后 60 f 再退 3 %；拉远前先有 2 % 的潜近。
- 注意事项：近景本身必须已经可读：按最终尺寸铺好场景，并从它的近景起步。
- 选择 `from`：默认 2.4 为约占画幅宽 40 % 的卡片取景，邻位边缘留在画外。若近景里只有一张卡，`from` = 画幅宽 / 卡片宽，再取大一点把圆角推出去：1920 画幅里四分之一宽的卡需要 4（2.4 时邻位文字两侧被切）；1080 x 1920 画幅里 270 x 480 的置顶卡需要 4.6。检查拉远的第一帧：除卡片边缘外没有被切掉的东西。

### DepthField
不同深度的东西（芯片、标签、卡片）由摄影机穿行其间：它们从画外以大尺寸到来、按各自速度缩入位置，驻留时彼此漂开，一次推送时飞出画面边缘；中心不动。
```tsx
<DepthField at={T.gather} dur={20} pushAt={T.leave} pushDur={13} items={[{ x: 0.5, y: 0.5, depth: 1, fixed: true, node: <Hub /> }, { x: 0.25, y: 0.2, depth: 1.6, node: <Chip label="Sales" /> }]} />
```
- 数字：`x`、`y` 为静止时占画幅的比例；`depth` 1 是对焦平面（一片场取 0.8-2.6）；到来 20 f，expo-out，从到镜头路程的 0.85 处起；推送 12-14 f，ease-in 穿过最远一层；比对焦平面更近的东西带模糊。
- 注意事项：5-12 件东西、三个或更多深度，绝不排成网格；主体坐在中心，`fixed`。

### FloorTilt
一行字所坐的平坦地面倾斜成俯视并旋转的地板，那行字躺在上面，后续物件落在上面；`from` 与 `to` 反过来用则把地板压平回一页纸。
```tsx
<FloorTilt at={T.tilt} dur={13} ground="#E6E1D6" grid={180} ink="rgba(30,24,10,0.35)" to={{ tilt: 54, turn: -24, zoom: 0.9, y: 70 }}>{line}</FloorTilt>
```
- 数字：12-14 f，slow-start in-out（前 5 f 几乎不动）；到 50-58 deg 倾斜与 -20 到 -28 deg 旋转；透视量为画幅宽的 1.1x。
- 注意事项：平面上必须有网格或色块，倾斜才看得出来；物件在倾斜完成后再落下。要承载物件的正交等距地板，用 grounds 库里的 `IsoFloor`。

### PullTilt
摄影机从贴近卡片一角开始，拉远的同时绕它回旋，卡片在透视中转开、页脚进入视野；它继续后退并转动。
```tsx
<PullTilt at={T.card} dur={11} from={2.2} fx={640} fy={420}><Composer /></PullTilt>
```
- 数字：11 f 内从 2.2x 到 1x，in-out，快帧上带模糊（至多 6 px）；到 -24 deg 旋转、12 倾斜、-3 翻滚；随后 60 f 再退 4 %、多转 5 deg。
- 注意事项：卡片在近景里必须是完成态；给它真实的阴影和有一点光的底面。

### RackFocus
镜头找到它的主体：缓慢推近下画面模糊到来、骤然变锐（`mode="snap"`），或场景改变状态时画面短暂变软后重新对焦（`mode="breath"`）。
```tsx
<Monitor><RackFocus at={T.screen} hold={6} snap={1} blur={11} push={0.02}><Chart /></RackFocus></Monitor>
```
- 数字：snap：10-12 px 模糊持续 6 f，下一帧变锐，60 f 内推近 2-3 %；只包住镜头对不上焦的东西（锐利边框内的屏幕内容）；breath：6 f 内模糊到 8 px 再回来。
- 注意事项：模糊部分要短；每个场景一次。

### ExposureRamp
不切镜，整个世界一起从石墨色变亮到柔白，同时摄影机保持移动；发光之物（屏幕、图标、图片）保持自己的颜色，它们周围的表面则在变。场景按它得到的曝光来取自己的表面。
```tsx
<ExposureRamp at={T.day} dur={32}>{(e) => <Camera keys={dockPan}><Dock slab={e.surface} shadow={e.shadow} /></Camera>}</ExposureRamp>
```
- 数字：30-34 f，in-out；`e.ground` 是空域，`e.surface` 是板材，`e.line` 是细线，`e.shadow` 从 0.5 到 0.18。
- 注意事项：要骑在一次摄影机运动上；静止画面变亮会被读成淡入淡出。变的是表面，绝不是主体。

### TiltScroll
一页长页在暗底上略微 3D 转动，像海报掠过镜头般稳定上滚；从 `rushAt` 起它的速度每几帧翻倍冲进剪辑点，纵向带拖影。
```tsx
<TiltScroll at={T.page} speed={8} rushAt={T.page + 66} tilt={8} turn={-6} ground="#0B0F18"><Page /></TiltScroll>
```
- 数字：页面占画幅宽 70 %；1080 下每帧 6-9 px，在 12 f 内升到该速度；rush 每 4.5 f 翻倍，拖影至多 18 px。
- 注意事项：页面必须值得顺带一读；在 rush 最快的一帧切镜，绝不让它停下来。

### RowTrack
摄影机以恒定高度沿一排东西（托盘里的槽位、卡片、圆圈、时间线上的年份）侧移，稳定减速，让每一个轮流走到中心，整排被读成一个长条整体。
```tsx
<RowTrack at={T.tray} dur={110} from={0.2} to={3.2} ground="#E9E9EC" items={slots} />
```
- 数字：1080 下起始约每帧 6-8 px，在 90-110 f 内按幂 1.6 的 ease-out 减速；物件占宽 34 %，间隔 5 %；快速段水平拖影至多 4 px。
- 注意事项：收在缓慢爬行上，绝不戛然而止，也绝不倒退；每件物件都得值得一看。

### PlanetPull
一片曾经填满画幅的深色网格地板拉远成一颗网格行星的顶部：四角张开露出天空，网格线弯成经线与纬线，受亮的边弧沉成低地平线，卡片可以升起在其上（`children` 画在天空之上、行星之后）。
```tsx
<PlanetPull at={T.world} dur={18} sky="linear-gradient(100deg, #E2403B, #F3713F 55%, #FFD2A6)" rim="#FFC48E"><Card /></PlanetPull>
```
- 数字：18 f，quadratic ease-out（四角在 3 f 内张开）；边弧从画幅上方降到高度的 37 %（`horizon`）；半径从高度的 7x 收到宽度的 1.05x；网格每 4 deg 一道；受亮边弧占高度 0.6 %。
- 注意事项：天空必须浓烈饱和（揭示本身全靠它）；暗面之上网格保持很淡。

### FractalPull
一片小方格网格、一道强力的行在其中逐格推进，向外复制（先是网格十字，然后是一片场），同时摄影机不停拉远，直到画面成为一片逐行闪烁的细密场。
```tsx
<FractalPull at={T.scale} dur={46} color="#E8492B" ground="#FFFFFF" />
```
- 数字：单元为 4 x 4 格；邻单元按离中心的距离依次出现（十字 3 f，之后更快）；46 f 内拉到 1/5，in-out；每个单元的行每 3 f 步进一次，各带自己的相位。
- 注意事项：浅底上只用一种颜色；场一旦变细就切走，绝不停留。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-camera`），以及只看那一件的命令：它的帧合在一张静帧里（在影片项目里运行；要看动起来的版本用 `render --film library-camera --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| CaretCam | `library-camera` | 0-119 | `node scripts/frames.mjs library --strip CaretCam` |
| PullReveal | `library-camera` | 120-189 | `node scripts/frames.mjs library --strip PullReveal` |
| DepthField | `library-camera` | 190-279 | `node scripts/frames.mjs library --strip DepthField` |
| FloorTilt | `library-camera` | 280-339 | `node scripts/frames.mjs library --strip FloorTilt` |
| PullTilt | `library-camera` | 340-419 | `node scripts/frames.mjs library --strip PullTilt` |
| RackFocus | `library-camera` | 420-469 | `node scripts/frames.mjs library --strip RackFocus` |
| ExposureRamp | `library-camera` | 470-549 | `node scripts/frames.mjs library --strip ExposureRamp` |
| TiltScroll | `library-camera` | 550-633 | `node scripts/frames.mjs library --strip TiltScroll` |
| RowTrack | `library-camera` | 634-743 | `node scripts/frames.mjs library --strip RowTrack` |
| PlanetPull | `library-camera` | 744-803 | `node scripts/frames.mjs library --strip PlanetPull` |
| FractalPull | `library-camera` | 804-873 | `node scripts/frames.mjs library --strip FractalPull` |

<!-- /library:reel -->
