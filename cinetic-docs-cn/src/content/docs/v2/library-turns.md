---
title: "素材库：转场"
---

# 素材库：转场

**用途**： 接场——一个场景变成下一个场景，盖满整个画幅。每件素材的 `use` 都以它携带什么开头（物件、按压、正在读的那行字、一个形状、一片色场、运动、一层驻留，或什么都不带、随音乐重拍的一次硬切）。优先考虑 `DiveInto`（扎进物件）、`WindowOpen`（一次按压开出它的窗口）、`DotIris`（携带那行字）、`ShapeMatch`（两个场景里同一个形状）与 `VelocityCut`（运动本身）。不在本册：兼做转场的文字退场（[type](/v2/library-type) 里的 `BlockOut`、`PushApart`、`ClipExit`）、摄影机运动（[camera](/v2/library-camera) 里的 `PullReveal`、`ExposureRamp`）、进入字标的接场（[objects](/v2/library-objects) 里的 `PixelIris`、`PlateSqueeze`）。别处的近邻：`DotIris` 与 `PushApart`（type）相邻，`ChipBloom` 与 `InlineChip`（type）相邻，`FrameCollapse` 与 `PlateSqueeze`（object）相邻，`GrowIris` 与 `PixelIris`（object）相邻，`CollapsePill` 与 `MorphBox`（fx）相邻，`StampHop` 与 `BlockOut`（type）相邻；见 [library.md](/v2/library#near-neighbours-across-categories) 与 [library.md](/v2/library#a-join-by-what-it-carries) 里的接场表。

一组成品动画，负责一个场景如何变成下一个场景。像其他东西一样从工具包导入（`import { DotReveal, GrowIris, WindowOpen } from '../../kit';`）。样片带 `library-turns` 带着名字播放每一件素材；`frames.mjs library --category turn` 会列出它们。让画面变得丰富的收尾图层（一道扫光、一次辉光、跟踪标识、点阵屏、通道分离、一个形变方框）自成一类：[library-fx.md](/v2/library-fx)。

每一款转场天生干净：在顶点处整个画幅被盖住，两个场景之间从不露出缝隙，而在它的最后一帧上，下一个场景完整且处于静止（一段 `dur` 帧的运动从 `at` 开始、在 `at + dur - 1` 落定，因此转场之后的那一帧与它的最后一帧完全相同：没有跳变）。每件都接受 `from` 与 `to`（两个满幅场景）、`at`（首帧）与 `speed`（1 即实测时序，2 快一倍）；`at` 之前它画 `from`，结束之后画 `to`，所以把它放进一个横跨两个场景的 Sequence 里。优先选能让真实物件或画面穿过剪辑点的转场（从手机胀出的圆点显现、扎进卡片、形状匹配、从按钮张开的光圈），而不是一次抽象的擦除。同类转场一部影片只用一次。

绝不要：用一道闪光遮掩切镜、冲击时抖动屏幕（再轻微也不行）、没有任何物件承载就突然改变底面颜色或明暗模式、若有若无的渐变底面、文字边上升边淡出的退场。踩在节拍上的硬变色试过并被放弃：它们读起来就像一次突兀的变色。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [DotReveal](#dotreveal#dotreveal) | join | 34 f | 下一场景以一片圆点（或方格单元）从一条边或一个物件中到来，胀大直到彼此合并 | 承载它从中长出的物件：下一场景以圆点从手机、图标或一条边里胀出；用于一幅图片或一个完整场景从某个小东西里到来，或紧跟一块安静的画面之后 |
| [BlockBurst](#blockburst#blockburst) | join | 19 f | 方形单元以菱形阵从物件中迸出，直到下一场景填满画幅；从一条边进入时呈阶梯状 | 承载它从中迸出的物件：方形单元从一个图标里破出、长成它的世界；用于数字化或金融产品 |
| [GrowIris](#growiris#growiris) | join | 6 f | 一个圆、圆角方框或椭圆从物件中长大，直到成为下一场景；场景在其内部从更小处落定 | 承载按压：按钮、胶囊或卡片长成它所许诺的场景（因果） |
| [DiveInto](#diveinto#diveinto) | join | 20 f | 摄影机以指数加速扎进一张卡片、一个窗口或一幅图片，其内部即下一场景 | 承载物件：摄影机进入屏幕上的卡片、窗口或图片，其内部即下一场景 |
| [WhipGate](#whipgate#whipgate) | join | 22 f | 一次不断加速的甩镜，模糊之中藏着一道两帧的闸门，下一场景以甩镜速度到来，拖影随之清散 | 承载运动：同一底色调上两个场景之间的一次快速甩镜 |
| [Shove](#shove#shove) | join, exit | 24 f | 旧场景被切成条带，一条接一条被推走，下一场景在其下方滑入并落定 | 承载运动：下一场景从下方滑入时，旧场景被成条推走；用于一句陈述让位于产品 |
| [ShapeMatch](#shapematch#shapematch) | join | 14 f | 一个形状脱离原位，移动到同一形状在下一场景中所处的位置，途中改变尺寸、圆角与颜色 | 承载一个形状：两个场景里都有的图标 tile、芯片或圆点移动到它的下一个位置（按形状做的匹配剪辑） |
| [GlitchCut](#glitchcut#glitchcut) | join | 8 f | 几帧之内画面碎裂、下一场景闪现其间，一帧一个破碎状态，硬切 | 什么都不带：随音乐重拍的一次硬切，碎裂几帧，只用一次 |
| [WindowOpen](#windowopen#windowopen) | join | 14 f | 一个窗口从被按的按钮里开出，下一场景的窗口在长大中的矩形内被完整画出 | 承载按压：被按的按钮长成它开出的窗口或面板；最常由影片手工搭出的接场，选这件即可 |
| [DotIris](#dotiris#dotiris) | join | 9 f | 一个圆点出现在某一点（两个词之间的空隙、一个按钮）上，按恒定比例逐帧张开成下一场景，场景在其内部以自身尺寸播放 | 承载正在读的那行字与它张开的起点（两个词之间的空隙、一个按钮），那行字在两个场景里画在同一位置；用于一行字张开进一个更亮或更暗的世界 |
| [ChipBloom](#chipbloom#chipbloom) | join | 7 f | 句子内的一枚图片芯片长大，把词向两侧撑开，随后在两帧内展开成满幅：它的图片就是下一场景 | 承载物件：芯片自己的图片变成画幅；用于一句点名下一场景所示之物的陈述 |
| [FaceDive](#facedive#facedive) | join | 12 f | 摄影机穿过一个多边形面（立方体的六边形面、一块 tile），其内部已装着下一场景；面跑赢了它里面的画面 | 承载物件：它的面已装着下一场景；用于一张物件图表，其中某一物件是下一个主角 |
| [VelocityCut](#velocitycut#velocitycut) | join | 11 f | 离场内容的速度逐帧翻倍，切镜落在最快的那一帧，下一内容以同样的方式运动进场并刹车 | 承载运动：下一内容以旧内容离开的速度进场；用于同一底面上的两个场景：一行字让位于产品、流程的一步让位于下一步 |
| [FrameCollapse](#framecollapse#framecollapse) | join, exit | 31 f | 整个画幅变成平坦色场上的一块面板：两侧先收进来，随后是上下两边，再缩成一个小方块，其上的文字始终可读 | 把旧画幅本身当作面板承载到一片色场上；用于为一个章节收束：问题镜头在答案到来前缩小退场 |
| [LensIris](#lensiris#lensiris) | join | 11 f | 两片大圆盘滚入并在旧场景上方合拢；下一场景在它们之间镜头形状的空隙里张开，边缘带一圈亮边 | 承载一个形状（两片合拢的圆盘）与它们的暗色场——即下一层底面；用于黑暗的三维世界、眼睛或镜头的隐喻 |
| [TiltLift](#tiltlift#tiltlift) | join, enter | 30 f | 旧的一行字带着竖向拖影升起，一张后仰的大卡片从下方模糊地升起；下一层底面在其背后涌上，卡片随后放平落定 | 承载向上的运动，与一片涌到卡片背后的色场；用于一句陈述让位于产品的第一张卡片 |
| [CrossFall](#crossfall#crossfall) | join | 12 f | 旧的一行字在原地变暗后退，下一个标题从上方落下，巨大而模糊，随后收锐落定 | 承载那行字的位置：标题落在刚才正被读的那行字上；用于同一暗底上的一串陈述与一个名字 |
| [PixelStair](#pixelstair#pixelstair) | join | 26 f | 下一场景以大方格单元推进：一拍二的天际线阵、边缘单元发亮，或一片越跑越快的松散单元 | 承载一片色场：下一层底面以单元的形式到来；用于一幅图片或一块看板让位于平坦底面、一个数字化产品 |
| [TileFlood](#tileflood#tileflood) | join | 30 f | 等距菱形 tile 从两个角落生成，加密成棋盘格，直到下一层底面填满画幅；其上的物件全程驻留 | 承载一层驻留：底面在物件背后涌来，物件不动；用于一张等距图表——底面变了，物件还在 |
| [Interleave](#interleave#interleave) | join | 7 f | 新旧逐帧交替（旧场景化作它自己的马赛克，新场景正在搭建），共七帧，随后新场景驻留 | 承载旧场景自己的素材（它的纹理帧），踩着音乐的节奏；用于同一材料的两个场景之间音乐的重拍上 |
| [StampHop](#stamphop#stamphop) | join | 7 f | 一个扁平方框沿线逐帧跳一个词；框下的那行字被换掉，方框继续在新词上跳行 | 承载那行字的位置与尺寸：框下只有词在变；用于随音乐做两行短句的节奏式更换 |
| [CollapsePill](#collapsepill#collapsepill) | join | 9 f | 被选中的一行把自己的内容模糊掉、融进自身表面，然后（高度远快于宽度）收拢成下一位置上的一枚小胶囊，胶囊收锐并显示标签 | 承载一个形状：那行的方框变成胶囊；用于一句请求、一条评论或一个结果变成运行它的任务（一个状态、一段进度、一次发送） |
| [StepTear](#steptear#steptear) | join | 16 f | 纸张按停顿的梯级被撕掉，撕边参差、呈像素阶梯状（一个角、对角、大半、全部），每一级都在原地给那行字添一个词 | 承载那行字（一级一词，原地不动）与撕开之下的下一幅画面；用于在一幅图片之上逐句搭建的陈述，社论式或拼贴式声腔 |

<!-- /library:pieces -->

## 各个转场

### DotReveal
下一场景以一片圆点（或方格单元）到来，从一条边扫入或从一个物件中长出；每个圆点都是下一场景的单一纯色，圆点胀大直到彼此合并，随后马赛克解析成清晰的画面。用于一幅图片或一个完整场景从一个小物件（一部手机、一个图标）或一块安静的画面中到来。
```tsx
<DotReveal from={phone} to={photoGround} front={<PlannerCard />} at={T.reveal} origin="top" pitch={36} shape="dot" sweep={14} grow={8} resolve={10} rag={0.35} wash="#7CCBFF" seed={3} />
```
- `origin`：`'top' | 'bottom' | 'left' | 'right'` 或 `{ x, y }`（物件的中心）。`shape="square"` 给出像素溶解。`dotRevealEnd(at, opts)` 是它的最后一帧。
- `front`：从 `at` 起清晰绘制在圆点之上的一层（新底面到来时其下的卡片或面板；它自己做动画）。只有底面穿过圆点和马赛克，因此 UI 全程保持可读。
- 数字：圆点从间距的 0.6 胀到 1.5（盖住自己的格子），历时 8 f；参差的前缘在 14 f 内扫过画面；马赛克按一拍二走过 36、24、18，随后 3 px 的模糊散去；水洗色在 `resolve` 的 10 帧内清散。约 34 f。
- 注意事项：在 resolve 结束之前，下一场景里的小字读不清；转场之后让场景先驻留。

### BlockBurst
方形单元以菱形阵从物件中迸出，直到下一场景填满画幅；单元先以半尺寸到场，两帧后长到全尺寸，个别先遣单元跑在前缘之前，有些单元先以轮廓出现。原点取一条边时，它呈阶梯状咬进来。用于数字化或金融产品，一个图标长成它的世界。
```tsx
<BlockBurst from={iconScene} to={nextScene} at={T.burst} origin={{ x: 960, y: 540 }} cell={60} reach={14} edge="#0B0B0C" outlines={0.07} seed={5} />
```
- 数字：单元 60 px；前缘在 14 f 内到达最远的角落（约每帧 0.8 个单元），最后的单元再过 5 f 落定；轮廓驻留 2 f（绝不在最后一帧上）；先遣单元提前 1-2 f。`blockBurstEnd(at, opts)`。
- 让物件贯穿始终：把图标画在转场之上，在 `at` 之前的 4 f 里把它压成单元（`PixelFilter`，step 先 22 后 34），下一场景从它里面迸出时让它清晰待在顶层，随后为那行字把它挪到一旁（样片带就是这么做的）。
- 注意事项：轮廓颜色应当是影片已经在用的颜色（它的墨色或强调色），绝不用新颜色。

### GrowIris
一个形状从屏幕上的物件中长大，直到成为下一场景，在最后一帧盖住每个角落（半径按最远的角解出）。其内部下一场景从更小处落定，所以张开读起来像一次穿过。用于打开它所许诺之物的按钮、胶囊或卡片。
```tsx
<GrowIris from={buttonScene} to={nextScene} at={T.open} x={960} y={540} r0={70} dur={6} inner={0.58} rim={ACCENT} />
<GrowIris ... shape="rounded" box={{ w: 1000, h: 150, r: 36 }} dur={8} />   // a card grows into the frame
<GrowIris ... shape="ellipse" aspect={1.3} />                                  // a letter's counter
```
- 数字：6 f 内从物件尺寸长到各角落；第 1-5 帧上半径走过全程的 34、49、59、79、100 %（`1 - (1 - t)^1.35`）；内部场景按 expo out 从 0.58 到 1；6 px 的柔边。
- 注意事项：从物件真实所在的位置开始（`x`、`y`、`r0` 或版式给出的 `box`），否则形状会跳变。
- 注意事项：光圈先显示张开点周围的下一场景。当下一场景的内容离那个点很远（代码在左上角的编辑器、标题横在画幅另一头的页面）时，张开的头几帧几乎是一块空素板：把内容挪到张开点，或改用 `WindowOpen`——它把整个窗口缩放进长大中的矩形。

### DiveInto
摄影机扎进一个物件（一张卡片、一个窗口、一幅图片），其内部即下一场景。推近按指数加速，直到物件的圆角方框盖住画幅、连角落一起；下一场景是物件内部的一块底板，窗口跑得比它快，于是有了纵深；落定之后场景还带着一点速度。
```tsx
<DiveInto from={deskScene} to={pictureScene} at={T.dive} box={{ x: 960, y: 640, w: 560, h: 340, r: 26 }} dur={20} plate={1.6} carry={0.03} blur={8} />
```
- 数字：20 f，对数尺度上的 cubic-bezier(0.4, 0, 0.75, 0.35)；底板以窗口的 `plate` 倍起步、长得更慢；外层场景的模糊在最后三分之一里最高到 8 px；落定后场景按指数尾巴再长 3 %（半衰期 `settle / 4`）并停在那里。窗口与底板都用 transform 定位。
- `soften`（屏幕上默认 36 px）：下潜进行到 8 % 到 58 % 之间时，窗口周围的场景失焦。推近会在画幅边缘切到邻居（列表里的其他卡片、网格里的其他格子），并把它们的边缘拉成横贯画幅的条带；变柔之后它们读作纵深。`soften={0}` 让它们保持清晰（平坦底面上的孤立物件）。
- 注意事项：下一场景里的文字应当在落定之后到来，而不是随窗口一路进来。物件的预览要画成底板将呈现的样子（下一场景按 `plate * w / 1920`，以窗口为中心，不许漂移），否则下潜的第一帧画面会跳。

### WhipGate
一次不断加速、绝不刹车的甩镜，模糊之中藏着一道两帧的闸门（两个场景在同一次拖影曝光里被穿过，随后下一场景被撕成条纹），下一场景以甩镜速度到来，拖影随减速清散。
```tsx
<WhipGate from={a} to={b} at={T.whip} dir="right" dur={12} dist={260} smear={26} land={8} enter={160} />
```
- 数字：12 f 的蓄势走 cubic-bezier(0.23, 0, 0.72, 0.12)，260 px，拖影从 1 到 26 px；2 个闸门帧；下一场景从后方 160 px 处带着 21 px 拖影进场，8 f 内落定。`whipGateEnd(at, opts)`。
- 运动场景让出的那一边用它自己的镜像填满（拖影之下是一条连续的边缘），所以没有一帧会露出缝隙或转场背后的底面。
- 注意事项：两个场景应共享一个底色调；闸门穿越它们，而不是遮掩一次从亮到暗的跳变。

### Shove
旧场景被切成条带（一行文字一条），一条接一条被推走，不断加速并拖出拖影；下一场景同时从另一侧在下方滑入并落定。用于一句陈述让位于产品。
```tsx
<Shove from={statement} to={phoneScene} at={T.shove} dir="left" cuts={[449, 632]} lag={3} alternate enterFrom="top" enter={0.35} ground={WHITE} />
```
- 数字：条带间隔 2-3 f，每条 14 f、expo in，最快的几帧上拖影最高 28 px；每一条连同它的拖影都在自己最后一个绘制帧上离开画幅。下一场景错出 35 % 画幅，再用 16 f 按 expo out 落定，起跑叠在最后一条的快帧里（它离开前 4 f），所以下一场景落定时，旧场景不会留一大块在旁边。
- 注意事项：`cuts` 要放在行与行之间；穿过一个词的条带边缘读起来像出错。下一场景不带底面绘制时务必给 `ground`（下一场景的底面）：在它落定之前，它让出的那条地带露出的就是底面。

### WindowOpen
一个窗口或面板从被按的按钮或卡片里开出：按钮的圆角矩形长成窗口的矩形（中心、尺寸与圆角一起移动），其内部下一场景的窗口早已排好并完整画出，缩放到恰好盖住长大中的矩形。绝不露出空底板，绝不靠滑动裁切边来揭示。一部影片最常手工搭的接场就是它；选这件。
```tsx
<WindowOpen from={cardScene} to={editorScene} at={T.open} box={{ x: 1300, y: 772, w: 340, h: 92, r: 46 }} win={{ x: 880, y: 540, w: 1460, h: 840, r: 30 }} dur={14} face={<OpenButton />} shadow={softShadow(5, PAPER)} />
```
- `box`：按钮在旧场景里的原样。`win`：窗口在下一场景里的原样（省略它则开到满幅）。`face`：按钮自己的标签与填充，按 `box` 尺寸绘制，在前五分之一（3 f）内淡出，至多放大 15 %。`windowOpenEnd(at, opts)` 是它的最后一帧。
- `carry`：开到满幅时，旧场景随窗口同行（到最后一帧以按钮为轴缩放至 1.6，按钮保持在窗口中心之下），于是它随长大的窗口一起离开画幅，而不是站在四周；取 1 则让它不动（给了 `win` 时这是默认值）。
- 数字：14 f 走 cubic-bezier(0.32, 0, 0.12, 1)（先短暂离开按钮，再长时间落定）；矩形在前 45 % 内取得窗口的形状（宽按钮不会长时间裁掉窗口的长边，且绝不窄于按钮）；内容按两个比例中较大的一个缩放（cover），以矩形为中心。
- 注意事项：窗口周围的场景在两个场景里必须相同（同一张书桌、同一个底面），旧场景里按钮周围的东西（它的卡片）要完全落在 `win` 之内，否则会有细条一直待在窗口旁直到最后一帧；做不到就开到满幅。窗口内容按最终尺寸排布：它被缩放，绝不重排。

### ShapeMatch
一次按形状做的匹配剪辑：旧场景里的一个形状（一枚图标 tile、一枚芯片、一个圆点）脱离原位，移动到同一形状在下一场景中的位置，途中改变尺寸、圆角与颜色；旧场景同时被朝另一侧带走；它落定时，下一场景在它周围切入。形状自己的那份拷贝是从旧场景里裁出来的，所以绝不会出现两个。
```tsx
<ShapeMatch from={lineWithTile} to={gridScene} at={T.match} dur={14} a={{ x, y, w: 120, h: 120, r: 28, color: ACCENT }} b={{ x: 960, y: 540, w: 300, h: 300, r: 68, color: ACCENT }} ground={PAPER} inside={<Icon name="Check" size={150} color="#fff" />} />
```
- 数字：14 f，形状走 expo in-out；旧场景在前 80 % 内按 expo in 离场，拖影最高 24 px。
- 注意事项：两个场景里的形状要严格画在 `a` 和 `b` 上；下一场景的其余部分等切镜之后再来。

### GlitchCut
几帧之内画面碎裂、下一场景闪现其间，一帧一个状态，硬切：两个场景的条带各自错位（每条都回绕，所以没有空边），旧场景在细格网格下被压成马赛克，一些行被撕成横向条纹，颜色通道被拉开，两者之间夹着两个场景各自的干净帧。
```tsx
<GlitchCut from={a} to={b} at={T.glitch} steps={['slice', 'from', 'grid-from', 'to', 'scan-to', 'slice', 'to', 'rgb-to']} hold={1} seed={7} shift={130} />
```
- 状态：`slice`、`grid-from` / `grid-to`、`scan-from` / `scan-to`、`rgb-from` / `rgb-to`、`from`、`to`。
- 数字：8 个状态各 1 f（慢节奏影片用 `hold={2}`）；条带高 30-150 px、至多错位 130 px，其中五分之一被拉伸 1.4-2.4x；通道分离 10 px；网格单元 18 px；扫描行 14 px、带一道 60 px 的条纹撕裂。`glitchCutEnd(at, steps, hold)`。
- 注意事项：一部影片至多一次，用在音乐的重拍上；绝不当默认切镜。

### DotIris
一个圆点出现在旧画幅的某一点上（两个词之间的空隙、一个按钮、一点闪光），按每帧相同的比例张开成下一场景，于是它读作一个圆点、然后一枚圆盘、然后整个画幅。下一场景在其内部以自身尺寸播放（是窗口，不是推近），旧场景在它的边缘之下继续运动。用于一行字或一个按钮张开进一个更亮或更暗的世界；把那行字画在两个场景的同一位置来携带它。
```tsx
<DotIris from={darkLine} to={lightLine} at={T.open} x={gapX} y={lineY} dur={9} r0={23} />
```
- 承载：那行字（两个场景里画在同一位置）与张开点。
- 数字：9 f 内从一个 23 px 的圆点（1080 画幅上）长到各角落；半径约每帧 x1.6（23、46、75、115、190、294、473、808 px，然后盖满）；1.5 px 的边缘。`inner` 低于 1 时内部多一次落定；`color` 是一圈会淡出的细环。
- 注意事项：那个点必须真实（`useTextLayout` 给出的空隙、按钮的中心）；按钮按自身尺寸张开的场合该用 `GrowIris`。

### ChipBloom
一枚嵌在句子里的图片芯片原地长大，词贴着它的边缘被撑开，随后沿一条连续曲线展开成整个画幅并盖住那些词：它的图片就是下一场景。`above` 与 `below` 在芯片那一行的上下各设一行（`lineStyle`），随芯片长大被撑开：竖幅画幅里是更完整的开场钩子。素材件自己排那行字；`from` 是它背后的底面。用于一句点名下一场景所示之物的陈述（与在行内展开芯片的 `InlineChip` 搭配）。
```tsx
<ChipBloom from={<Ground color={WHITE} />} to={photoScene} at={T.bloom} before="we keep the sea" after="in one place" style={type} chip={{ w: 200, h: 112, r: 26 }} />
```
- 承载：物件：芯片自己的图片变成画幅。
- 数字：`dur` 6 f 从静止长到 `grow`（1.75x），随后 `open` 8 f 到满幅，两段在同一条 `chain` 上按对数尺度走（速度连续传递；柔和落定；中心对到画幅中心，圆角收到 0）；内部图片始终盖住芯片。长大后的一行保持在画幅宽的 88 % 以内：窄画幅里芯片宽度长得少，高度至多多长 1.6x。展开时词停在原地，由芯片盖住。
- 注意事项：芯片从第一帧起显示的就是下一场景自己的图片（`to` 要画成静止：不许漂移，落定之前不出文字）。

### FaceDive
摄影机穿过物件的一个面（默认是立方体的六边形面，任意多边形皆可），其内部已装着下一场景。面按恒定比例逐帧长大并向中心漂移；其内的画面长得慢得多，于是面跑赢了它；旧场景的其余部分以三分之一的速率推进。
```tsx
<FaceDive from={diagram} to={nextScene} at={T.dive} x={640} y={430} r={210} sides={6} rot={-90} dur={12} preview={30} />
```
- 承载：物件：它的面已装着下一场景。
- 数字：12 f，约每帧 x1.12（宽度的 0.3 到 1.15）；最后一帧上面内圆包住各角落；内部场景从 0.85 到 1。`preview` 在 `at` 之前把这个面画成静止（旧场景就不必画它）。
- 注意事项：这个面必须是主体，是故事扎进去的那一件物件；卡片、屏幕或窗口请用 `DiveInto`。

### VelocityCut
一次藏在速度交接里的切镜：旧内容缓缓爬行，速度逐帧翻倍，切镜落在最快的那一帧，下一内容进场时已在以同样的方式运动并刹车。谁也不离开画幅；眼睛跟着速度走。用于同一底面上的两个场景（一行字让位于产品、流程的一步让位于下一步）。
```tsx
<VelocityCut from={lineOnly} to={cardOnly} at={T.cut} dir="left" dur={5} travel={0.1} enter={0.08} land={6} ground={WHITE} />
```
- 承载：运动：下一内容以旧内容离开的速度进场。
- 数字：1920 画幅上逐级 6、12、24、48、96 px（都取宽度的 0.1）；下一内容退后宽度的 0.08，每帧收拢 0.3（150、45、14 px），6 f 内静止。`smear` 加一个方向性模糊（实测为 0）。`velocityCutEnd(at)`。
- 注意事项：两个场景都不带各自底面传入，并给出 `ground`；这个运动移动的是内容，绝不是世界。

### FrameCollapse
整个画幅变成平坦色场上的一块面板：两侧先收进来，上下两边两帧后跟上，然后滑落到一个小方块，其内容缩得少一些，因此上面的文字始终可读；随后下一场景切入。用于为一个章节收束（问题镜头在答案到来前缩小退场）。
```tsx
<FrameCollapse from={problemShot} to={answerScene} at={T.close} ground={BRAND} dur={31} side={0.43} />
```
- 承载：旧画幅本身，作为一块面板，落到一片色场上。
- 数字：31 f；宽度为画幅的 1、0.79、0.64、0.56、0.50 …… 0.24，高度从 f2 起到 0.43；内容缩到约 `side`^0.45（0.68）；直角。
- 注意事项：底面是影片自己的品牌色场，绝不用新颜色；那行字要排短（两行以内），收拢的面板才不会裁掉它。

### LensIris
两片大圆盘从两侧滚入，框住旧场景，并在长大的同时（摄影机推近）在它上方合拢，合上时盖住每个角落；下一场景在一枚镜头（两个圆的交叠）里张开，它已高过画幅，同时向两侧变宽，边缘带一圈亮边。
```tsx
<LensIris from={worldA} to={worldB} at={T.shut} color={NIGHT} rim={SKY} dur={6} open={5} gap={0.3} />
```
- 承载：一个形状（两片合拢的圆盘）与它们的暗色场——即下一层底面。
- 数字：圆盘半径从高度的 0.62 起，在 `at` 之前的 14 f 内滚入，按 ease-in 用 6 f 合拢；镜头在 5 f 内张开，半宽依次达到终值的 0.07、0.3、0.53、0.77、1（解出时保证最后一帧盖住角落）；镜头圆半径为高度的 1.8 倍。
- 注意事项：`color` 必须是下一场景的底面（镜头之外，画幅一直是那个颜色，直到它盖满）；用于黑暗的三维世界。

### TiltLift
一次转入后仰卡片的模糊升镜：旧的一行字带着竖向拖影升起（绝不淡出），一张在透视中后仰的大卡片从下方模糊地升起；下一层底面在其背后自底边涌上；卡片在四帧内变清晰并放平落定。`to` 是卡片的图层（不带底面），`ground` 是下一层底面。
```tsx
<TiltLift from={statement} to={cardLayer} at={T.lift} ground={COBALT} dur={9} settle={21} tilt={28} rise={0.6} />
```
- 承载：向上的运动，与一片涌到卡片背后的色场。
- 数字：升起的 80 % 在 2 f 内完成（9 f expo out）；竖向拖影 20 px，到 f4 归零；倾斜 28 deg 在 30 f 内转到放平（quint out）；旧场景在三帧里分别升起高度的 0.04、0.22、0.5；涌上从底部逐级推进（一道辉光、三分之一、一半、全部），顶部柔化。`tiltLiftEnd(at)`。
- 注意事项：卡片要占宽度的大半；底面用影片已经在用的颜色。

### CrossFall
同一暗底上两行字之间的一次交叉换位：下一个标题落在旧那行字的上方，巨大、模糊且暗淡，随后收锐落定；旧的那行字留在原地，更小更暗，在第 5 帧消失，此刻标题还是柔的。
```tsx
<CrossFall from={oldLine} to={title} at={T.title} ground={NIGHT} dur={12} hold={5} scale={1.5} blur={22} side={-0.06} />
```
- 承载：那行字的位置：标题落在刚才正被读的那行字上。
- 数字：新标题 1.5x、22 px 模糊、30 % 亮度，12 f 内静止（`1 - (1 - t)^2.2`：第二帧走完三分之一），从侧面 6 % 处漂入；旧的那行字在 3 f 内到 0.94x 与 12 %。
- 注意事项：用在暗的平坦底面上（暗淡的起点在那里读作纵深）；旧的那行字绝不升起或漂移。

### PixelStair
大方格单元的阶梯式像素擦除。`front="skyline"`：下一场景以一排方块组成的天际线推进、一拍二驻留，紧贴其前缘的单元以 `tints` 发亮；`front="scatter"`：松散的单元跑在不断加速的前缘之前，一拍一。
```tsx
<PixelStair from={photoScene} to={greyField} at={T.wipe} tints={['#FFD27A', '#FFA48C', '#FFE9B8']} />
<PixelStair from={board} to={brandField} at={T.wipe} front="scatter" />
```
- 承载：一片色场：下一层底面以单元的形式到来。
- 数字：skyline 26 f，单元为宽度的 1/42，角度自左上起 35 deg，f10 时过半，收尾拖得长；scatter 26 f，单元 1/64，角度 14 deg，t^3.5（f17 时占画幅五分之一），阈值的三分之一随机。
- 注意事项：tints 是旧画面自己的颜色（它的亮部），绝不用新的强调色；平坦场景上就别传。

### TileFlood
等距菱形 tile 从两个角落生成（第二个晚几帧），繁殖成一片参差的棋盘格并不断加厚，直到下一场景就是整个画幅；`front` 上的物件全程留在顶层。
```tsx
<TileFlood from={lightGrid} to={darkGrid} front={<Slabs />} at={T.flood} dur={30} tiles={12} corners={['bottom-left', 'top-right']} delays={[0, 0.15]} />
```
- 承载：一层驻留：底面在物件背后涌来，物件不动。
- 数字：tile 为宽度的 1/12、高的 0.58（标准等距）；每块 tile 在自己的帧上弹出；阈值的三分之一随机，所以孤立的 tile 会提前很多落位；时钟按 ease in 走（t^1.6）。
- 注意事项：主体要放在 `front` 上；什么都不携带的泛滥读起来只是一次擦除。

### Interleave
逐帧交替：每一帧显示一个完整状态——旧场景、下一场景（正在搭建自己）或旧场景的一种纹理（默认是它自己的马赛克）——约七帧；随后下一场景驻留。没有混合，没有淡变，没有白帧或反色帧。
```tsx
<Interleave from={line} to={pile} at={T.hit} pattern={['alt', 'to', 'alt', 'to', 'alt', 'to', 'alt']} cell={18} />
```
- 承载：旧场景自己的素材（它的纹理帧），踩着音乐的节奏。
- 数字：7 f；默认纹理是旧场景化作 18 px 马赛克（传 `alt` 可得网格或圆点版本）；另一种形式在 5 f 内交替 `from` 与 `to`。`interleaveEnd(at, steps)`。
- 注意事项：一部影片一次，用在音乐的重拍上；纹理帧是旧场景自己的素材，绝不是一道闪光。

### StampHop
一个扁平方框沿线逐帧跳一个词，逐个盖住每个词；最后一个词之后的下一帧，新的一行已在框下就位，方框继续在新词上跳行并离去。每一帧都是一个完整状态。
```tsx
<StampHop from={ground} to={ground} at={T.swap} text="They read it once" next="Now it stays" style={type} color="#F2F3F5" />
```
- 承载：那行字的位置与尺寸：框下只有词在变。
- 数字：一词 1 f（要更慢用 `hold`）；方框为词宽加两侧各 0.08 em，高 0.98 em，底边在基线上方 0.8 em 处。`stampHopEnd(at, words, nextWords)`。
- 注意事项：两到五个词的行，跳跃落在音乐的十六分音符上。

### CollapsePill
一行（一条评论、一个列表项、一个结果）变成它所启动任务的胶囊：它的内容模糊着融进自身表面，那块板微微下沉并收拢——高度远快于宽度——在柔和的模糊之下收到胶囊的位置与颜色；胶囊收锐，标签到来。`from` 与 `to` 是不含这一行和胶囊的场景（素材件把两者都画出来，并在 `to` 上继续画着胶囊）。
```tsx
<CollapsePill from={thread} to={sending} at={T.pick} a={{ x: 960, y: 540, w: 1080, h: 128, r: 30, color: '#F2F3F5' }} b={{ x: 960, y: 820, w: 460, h: 72, r: 36, color: BRAND }} row={<Row />} pill={<PillLabel />} />
```
- 承载：一个形状：那行的方框变成胶囊。
- 数字：9 f；内容在 3 f 内消失；下沉 1 f，沉下那行高度的 10 %；收拢 3 f（高度走 expo out，宽度走 quad out）；模糊最高 10 px、在收拢时最大，f9 前恢复清晰；颜色在模糊之下融合；背后的场景在 5 f 内模糊并暗去。
- 注意事项：胶囊必须是这一行变成的东西（它的任务在跑、它的结果）；颜色用影片已经在用的那一种。

### StepTear
纸张按停顿的梯级被撕掉（一个角、对角、大半、全部），每一级都在参差、呈像素阶梯状的撕边下露出更多下一幅画面，并给那行字添一个词；那行字原地不动，只在最后一级换一次墨色。
```tsx
<StepTear from={<Ground color={WHITE} />} to={<Photo src={pic} />} at={T.tear} words={['Read', 'the', 'whole', 'tide']} style={type} ink="#B5482F" inkTo="#fff" hold={5} />
```
- 承载：那行字（一级一词，原地不动）与撕开之下的下一幅画面。
- 数字：4 级各 5 f，级间不补间；层级为最远值的 0.3、0.55、0.8、1；角落依次为右上、左下、右下，间距 0.22；撕边按宽度 1/160 的网格做阶梯，参差噪声 0.1。`stepTearEnd(at)`。
- 注意事项：三四个在两种底面上都读得清的短词：把 `y` 设在画面平静均匀的部分（天空、一面墙）上，绝不在浪花或繁杂细节上；一部影片撕一次。

## 辅助件
`PixelFilter`、`SmearFilter`（方向性模糊，边缘复制）与 `SplitFilter`（通道分离）是转场和特效用到的 SVG 滤镜（`src/kit/library/_shared.tsx`）；把其中一件放进组件树，再把某一图层的 `filter: url(#id)` 指向它。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-turns`），另有只看那一件的命令：它的帧合成一张静帧（在影片项目里运行；要看动起来的版本用 `render --film library-turns --range a-b`，要看一场转场原尺寸的连续九帧用 `joins --film library-turns --at <frame>`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| DotReveal | `library-turns` | 0-179 | `node scripts/frames.mjs library --strip DotReveal` |
| BlockBurst | `library-turns` | 180-304 | `node scripts/frames.mjs library --strip BlockBurst` |
| GrowIris | `library-turns` | 305-416 | `node scripts/frames.mjs library --strip GrowIris` |
| DiveInto | `library-turns` | 417-510 | `node scripts/frames.mjs library --strip DiveInto` |
| WhipGate | `library-turns` | 511-584 | `node scripts/frames.mjs library --strip WhipGate` |
| Shove | `library-turns` | 585-660 | `node scripts/frames.mjs library --strip Shove` |
| ShapeMatch | `library-turns` | 661-740 | `node scripts/frames.mjs library --strip ShapeMatch` |
| GlitchCut | `library-turns` | 741-808 | `node scripts/frames.mjs library --strip GlitchCut` |
| WindowOpen | `library-turns` | 809-885 | `node scripts/frames.mjs library --strip WindowOpen` |
| DotIris | `library-turns` | 886-955 | `node scripts/frames.mjs library --strip DotIris` |
| ChipBloom | `library-turns` | 956-1031 | `node scripts/frames.mjs library --strip ChipBloom` |
| FaceDive | `library-turns` | 1032-1113 | `node scripts/frames.mjs library --strip FaceDive` |
| VelocityCut | `library-turns` | 1114-1185 | `node scripts/frames.mjs library --strip VelocityCut` |
| FrameCollapse | `library-turns` | 1186-1266 | `node scripts/frames.mjs library --strip FrameCollapse` |
| LensIris | `library-turns` | 1267-1341 | `node scripts/frames.mjs library --strip LensIris` |
| TiltLift | `library-turns` | 1342-1417 | `node scripts/frames.mjs library --strip TiltLift` |
| CrossFall | `library-turns` | 1418-1489 | `node scripts/frames.mjs library --strip CrossFall` |
| PixelStair | `library-turns` | 1490-1625 | `node scripts/frames.mjs library --strip PixelStair` |
| TileFlood | `library-turns` | 1626-1699 | `node scripts/frames.mjs library --strip TileFlood` |
| Interleave | `library-turns` | 1700-1767 | `node scripts/frames.mjs library --strip Interleave` |
| StampHop | `library-turns` | 1768-1829 | `node scripts/frames.mjs library --strip StampHop` |
| CollapsePill | `library-turns` | 1830-1898 | `node scripts/frames.mjs library --strip CollapsePill` |
| StepTear | `library-turns` | 1899-1968 | `node scripts/frames.mjs library --strip StepTear` |

<!-- /library:reel -->
