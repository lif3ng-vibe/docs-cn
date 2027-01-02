---
title: "素材库：物件与标志"
---

# 素材库：物件与标志

**用途**： 物件与标志：以数字画出的图片、实体、会搭建的形状、环绕中心悬挂之物，以及组合字标。优先取用 `LockupType`（默认片尾卡）、`TilePop`（多图同现）、`MarkCondense`（标志以设计工具搭建的方式到来）、`OrbitRing`（环绕一件产品的众多应用）与 `DotRing`（一次连接达成）。不在本册：当作文字来演的词（[type](/v2/library-type)）、界面（[ui](/v2/library-ui)）、底面（[grounds](/v2/library-grounds)）。本册有几件素材只在半尺寸下检验过、或只对比过一次；各自的注意事项有注明。别处的近邻：`PlateSqueeze` 与 `FrameCollapse`（turn）、`PixelIris` 与 `GrowIris` 及 `DotIris`（turn）、`SlotSwap` 与 `InlineChip`（type）、`DealtStack` 与 `PartStack`（type）、`CardDrift` 与 `OrbitRing` 及 `DepthField`（camera）、`CellStack` 与 `StepScan`（fx）相邻；见 [library.md](/v2/library#near-neighbours-across-categories) 与 [组合字标](/v2/library#the-lockup)。

会动或被搭建起来的形状、图标、图片与标识：一笔一笔画出的标志、组装起来的图标、被切开、折叠或堆叠的图片、由零件搭出的一台设备。公司的标志永远用真的（`<Brand>`）；素材件只是移动它，绝不重画它。每件素材住在 `src/kit/library/objects/`（一件一文件，以它命名），目录条目在 `src/kit/library/catalog/object.ts`（`category: 'object'`），并在 `library-objects` 样片带里占一个 segment（`src/films/library/ReelObjects.tsx`）；`frames.mjs library --category object` 会列出它们。新增素材按 [library.md](/v2/library#how-to-add-a-piece) 的清单来；下面两张表由目录生成。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [TilePop](#tilepop#tilepop) | enter, build | 48 f | 照片瓦片一帧一枚地弹出、四散，再聚成一条升起的缎带；每枚以双色诞生，切成真实颜色 | 影片开场时一次呈现许多图片：一个社区、一份目录、产品服务的人群 |
| [DealtStack](#dealtstack#dealtstack) | build, emphasis | 25 f | 照片卡在一行字的空隙里一张张发叠上来，每张以方块单元破格浮现，牌堆向上扇开、把两边的词推开 | 讲多样性或数量的一行字（每一个想法、你的每一段时刻），图片就是证据 |
| [BlobMerge](#blobmerge#blobmerge) | build | 32 f | 两团圆 blob 漂近，以一条液态颈部相融，分裂变小，融成一颗胶囊再缩成一点，那一点瞬间落成标志 | 标志浑圆或柔和的品牌，其组合字标的开场；两物合而为一 |
| [LockupType](#lockuptype#lockuptype) | build | 26 f | 标志驻留，然后一次滑动左移，名字在其旁逐个出现（约一帧半一个字母），组合字标收在居中 | 标志已被搭建或带入之后的组合字标；默认片尾卡 |
| [CubeSplit](#cubesplit#cubesplit) | build | 58 f | 一枚等距立方体裂成四块，四块挥摆成一圈八块的环，环翻倒落平，成为一枚像素标志 | 由方块单元组成的标志；关于积木、数据或基础设施的产品 |
| [SquareTunnel](#squaretunnel#squaretunnel) | build, join | 43 f | 一个正方形张开成环，新的正方形在环心诞生，每一圈都以同一速度向外生长，直到最后一个长实、盖满画幅 | 从画面上已有的正方形（一枚瓦片、一格单元、一个按钮）扎进下一场景的底面：纵深、速度、穿越 |
| [PixelMark](#pixelmark#pixelmark) | build, enter | 14 f | 方形单元组成的标志以试错方式拼装，残缺的组一闪一灭，然后立住，发丝辅助线沿单元边缘伸出 | 以方格绘成标志的技术产品，开场或收尾标志 |
| [TumbleLockup](#tumblelockup#tumblelockup) | build | 16 f | 应用 tile 从一个点带倾斜与过冲地长大，字形从第一帧就在其上，名字的字母每隔两帧翻滚进来，小而倾斜，以墨色升入位置 | 带彩色 tile 的消费级应用的组合字标；一个干脆明亮的结尾 |
| [DotRing](#dotring#dotring) | build | 34 f | 散落的圆点沿弧线飞成一个转动的环，拉长成短划把环合拢，颜色逐段灌满圆环，一道光绕环跑一圈 | 一个连接达成的时刻：许多输入合而为一、一次同步、一条链路建立 |
| [CurlRing](#curlring#curlring) | build, exit | 73 f | 一排图片瓦片转为彩色，倾成一条对角线，然后逐枚卷成一个环，环旋转并向中心内爆 | 产品从中心登场之前，许多东西聚成一物 |
| [PillBurst](#pillburst#pillburst) | enter, exit | 50 f | 工具胶囊从一行字背后迸出，带着倾斜落在它四周；到下一行，它们受重力坠落，在底部堆成一堆 | 问题节拍：工具、标签页或应用太多，然后全部散架 |
| [CellStack](#cellstack#cellstack) | build, loop | 30 f | 白色底板上，方形单元排成一行出现，各行以渐大的圆点在下方加入，底板由横条长成正方形，然后各行像 loader 一样轮流点亮 | 一行字之下工作、索引或收集；有性格的 loader |
| [DiagonalStream](#diagonalstream#diagonalstream) | idle, emphasis | 60 f | 两条圆角图片卡带沿同一条对角线在居中一词的上下流动，边缘的卡片被软化，各自略微转动 | 一个短词背后的数量：一座图库、一条信息流、产品容纳的一切 |
| [BlockPrint](#blockprint#blockprint) | build | 24 f | 一幅拼贴自己印出来：矩形以平坦的粉彩色块落下，几帧后切成各自的照片，有些保持色块，整组缓缓放大 | 编辑类或创意品牌拼装它的世界；以 `corners` 布局围着居中一词 |
| [MarkDolly](#markdolly#markdolly) | enter, build | 26 f | 标志作为挤出倒角实体的极近景拉远并转动，直到整个标志立在画幅中，然后切成平面的标志 | 由大胆形状组成的标志，其组合字标的开场；品牌的揭示 |
| [PixelatePortrait](#pixelateportrait#pixelateportrait) | join, build | 9 f | 一张照片碎成粗糙的方块，切成以粗颗粒单位像素呈现的标志，再按定格的分辨率阶梯变锐 | 从世界的图片到标志；像素或复古品牌；作首尾呼应用 |
| [PlateSqueeze](#platesqueeze#platesqueeze) | join, build | 10 f | 满幅色场先从两侧、再从四边压进，收进标志周围小小的应用图标底板，身后留下几帧自己的一级残阶 | 从满幅品牌色到组合字标的应用图标 |
| [PixelIris](#pixeliris#pixeliris) | join | 8 f | 一圈方形像素从一点张开，疾速掠过四角，其内的下一场景由大而柔落定成清晰 | 从繁忙场景切到字标或品牌场景上；数字化产品 |
| [ConstructType](#constructtype#constructtype) | build | 24 f | 两枚手柄圆点、其间一条发丝线、一个分步向右张开的方框，名字敲进框里，每个字母先淡后墨 | 设计、建筑或开发者工具的字标；名字以产品摆放东西的方式排布 |
| [MarkCondense](#markcondense#markcondense) | build | 30 f | 标志的蓝图先自己画出来（发丝线 tile、构造圆、角部手柄），然后真正的标志从一团浅色斑驳的模糊里由内凝聚出来，蓝图淡去 | 应用图标或标志以设计工具搭建的方式到来；安静浅底上的一次揭示 |
| [DotWave](#dotwave#dotwave) | build, loop | 36 f | 一枚发光的圆点横向张开成一排细条，像电平表一样活着，上下各有暗行，还能平息回一条安静的点线 | 一个声音、一通通话、一个信号：一行字之下或之旁，从画面上已有的一个点长出 |
| [OrbitRing](#orbitring#orbitring) | idle, loop | 60 f | tile 沿一个扁平椭圆环绕中心物件运行，前面大而清晰，后面小、柔且更暗 | 环绕一件产品或一个人物的众多应用或服务；围住影片主角的一个世界 |
| [WireTetra](#wiretetra#wiretetra) | build | 60 f | 两个圆点之间的一条发丝线在空间中转动，裂成三角形，升起为线框四面体，一面一面以磨砂玻璃填满，暖光在其中绽开时荡近 | 抽象开场：产品出现之前，一个想法成形、一个模型、一台引擎 |
| [SpiralFan](#spiralfan#spiralfan) | build, enter | 20 f | 一个正方形收缩并倾斜，其下的卡片像一副牌沿一条螺旋臂扇开，整团云顺时针旋转，绕着中心大范围张开 | 产品触及的一切（输入、格式、集成）从一物中迸出，围着一条短行 |
| [SlotSwap](#slotswap#slotswap) | emphasis | 45 f | 两个词之间，一张图片卡越切越快地切到下一张图片，每张尺寸不同，两个词在同一帧抱住每一张卡 | 一行以许多图片为证据的字（作品、产品、人），在同一个槽位里讲完 |
| [CardDrift](#carddrift#carddrift) | idle | 60 f | 小卡片在一条居中行的周围以几个深度漂浮，各自以自己的速度缓缓向外漂移，额外的芯片一枚一枚在空隙里蹦出 | 一条短行周围的世界：产品收集的一切、一幅工作画布，在那行字被读完期间驻留 |

<!-- /library:pieces -->

## 各个素材件

每件素材都接受 `at`（它的首帧），从 `useVideoConfig()` 读画幅尺寸，并逐帧确定（散落之物用 `seed`）。图片是公开路径（`'img/tide.jpg'`）或 URL。样片带里的标志与名字都是虚构的；影片给它们自己的（公司的真标志经 `<Brand>`，绝不重画）。

图片：

### TilePop
方形照片瓦片一帧一枚地弹出，自左下四散，然后聚成一条向右升起的缎带，视野跟随最新的瓦片并推近。每枚瓦片以双色渐变映射诞生，几帧后切成真实颜色。用于片头的一大群图片：产品服务的人群、一份目录。
```tsx
<TilePop pics={photos} at={T.open} count={24} dark="#1D5FA0" light="#F2E6BE" />
```
- 数字：前十二枚一帧一枚，之后每两帧一枚；瓦片硬切出现（无缩放、无淡入）；双色停 3-6 f，经一帧中间帧变成真实颜色；最新瓦片在 2、11、23、35、49 f 为宽度的 3、7、12、24、30 %；缎带上升 15 度；最早的瓦片在 8-22 f 聚入其中。
- 注意事项：图片要多才能读出“多”；照片寥寥时，每枚瓦片各取自己的裁切（`cropOf`）。

### DealtStack
一行字的空隙里放一张圆角照片卡；每隔几帧，一张新照片发到顶上，以方块单元破格浮现，每张卡带一点小转向上、向右挪一步，于是一叠扇开的牌堆越长越高，把两边的词推开。
```tsx
<DealtStack pics={photos} at={T.stack} before="Moments" after="kept" deals={[8, 12, 16, 19, 23]} />
```
- 数字：发牌间隔递减（8、12、16、19、23 f）；每次为 2 f 的方块溶解（方块为卡片的 2.2 %）；每张卡右移宽的 1.3 %、上升高的 1.1 %、转动 2.5 度；牌堆在 24 f 内从 1 线性放大到 1.22；卡片为宽 23 % x 高 45 %；词为高的 6 %，字重 560。
- 注意事项：每侧一个短词；卡片是图片，绝不是用来读的文字。

### DiagonalStream
两条圆角图片卡带沿同一条对角线在居中一词的上下流动，方向相反或同向上行，边缘卡片被软化。`develop` 让每张卡以双色映射起步；`toCentre` 把它们淡入一个中心。
```tsx
<DiagonalStream pics={photos} at={T.feed} angle={35} flow="opposite" />
<DiagonalStream pics={photos} at={T.feed} flow="same" develop toCentre />   // streams flowing into the icon
```
- 数字：两条卡带距中心各为高的 26 %；卡片为高的 21 %，圆角 12 %，重叠 30 %；每帧移动宽的 0.5 %；距边缘 15 % 以内模糊至多 4 px；转动 +-4 度。
- 注意事项：词保持短；卡片是纹理。

### BlockPrint
一幅拼贴自己印出来：每块矩形以平坦的粉彩色块落下，2-6 帧后切成它的照片；有些保持色块；整组缓缓放大。`layout="corners"` 把各件围着居中一词摆放。
```tsx
<BlockPrint pics={photos} at={T.collage} layout="corners" colors={['#F4E98C', '#F7A1A8', '#A9C4F5']} />
```
- 数字：每 2-3 f 落下一件；色块停 2-6 f，然后在单帧上切成照片；约四分之一保持色块；整组从 100 % 到 106 %（expo out）。
- 注意事项：是印刷，绝不是淡入或滑入；三或四块粉彩色块。

### SlotSwap
两个词之间，一张图片卡越切越快地切向下一张图片，每张尺寸与形状都不同，两个词在同一帧抱住每一张卡；最后一张图片驻留。
```tsx
<SlotSwap pics={work} at={T.proof} before="Every" after="kept" gaps={[7, 6, 6, 5, 5, 4, 4, 4]} />
```
- 数字：切镜间隔 7、6、6、5、5、4、4、4 f；卡高为高的 30-46 %，宽为其 0.7-1.5 倍，圆角为高的 4 %；词为高的 6.2 %（字重 560），距卡片 0.45 em。
- 注意事项：每侧一个词；只做硬切，绝不滑移或淡变。

### CardDrift
小卡片在一条居中行周围以几个深度漂浮，各自以自己的速度缓缓向外漂移（近的大而清晰，远的小而柔），同时芯片一枚一枚在空隙里蹦出。
```tsx
<CardDrift at={T.world} items={cards} pops={[<Chip ... />, ...]} clear={{ w: 0.4, h: 0.24 }} />
```
- 数字：净空中心为宽 40 % x 高 24 %；深度带来 60 到 120 % 的缩放、3 px 到 0 的模糊，以及每帧宽的 0.05 到 0.25 % 的漂移；第一批在 0-8 f 落位；从 14 f 起每 6 f 蹦出一枚（4 f 内到 108 %，再回 100 %）。
- 注意事项：每张卡都是影片的真实内容；那行字留在净空中心里。

### CurlRing
一排图片瓦片从左到右转为彩色，倾成一条上升的对角线然后卷曲：领头的瓦片升起、越顶向左转，其余沿它的路径跟随，于是这一排弯成一个旋转并向内爆缩的环。
```tsx
<CurlRing pics={photos} at={T.gather} count={6} />
```
- 数字：上色每枚 2.5 f；16-24 f 倾到 30 度；卷曲 24-40 f；环半径为高的 30 %；到 60 f 转过四分之一圈；内爆 60-73 f（半径收到 6 %，瓦片收到 60 %，再转半圈，ease-in）。瓦片始终保持直立。
- 注意事项：5-8 枚瓦片；在内爆的中心处让某物生长出来。

### PixelatePortrait
一张满幅照片碎成粗糙的方块，切成暗底上以粗颗粒单位像素呈现的标志，再按定格的分辨率阶梯变锐。
```tsx
<PixelatePortrait src="img/portrait.jpg" at={T.mark} shape={MARK_PATH} color="#fff" ground="#15110D" />
```
- 数字：照片 1 f，马赛克 1 f（方块为宽的 2.5 %），然后横跨标志 10 格停 3 f、16 格停 2 f、26 格停 1 f，之后 36 格；中间几阶上被半覆盖的格子呈灰色。
- 注意事项：标志须是粗壮的闭合轮廓（100 x 100 方框里的一条 SVG path）；10 格下细笔画会读作噪点。

形状与实体：

### BlobMerge
两团圆 blob 漂近，以一条液态颈部相触，融合，分裂变小，融成一颗胶囊再缩成一点，在那一点出现的帧上，标志瞬间落位。
```tsx
<BlobMerge at={T.mark} color={INK} mark={<Mark size={190} />} />
```
- 数字：各半径 144 px，相距 600 px（1920 宽下）；18 f 相触，20-21 f 一团 blob，23 f 两团 85-90 px，28-29 f 一颗胶囊，30 f 一枚 22 px 的点；标志在 31 f 出现，3 f 内从 112 % 收到 100 %。颈部是 metaball（模糊加阈值）。
- 注意事项：一部影片一次，放在平坦底面上，用标志自己的颜色。

### DotRing
散落的圆点沿弧线飞成一个环，越飞越大；环转动，圆点拉长成短划把环合拢，颜色逐段灌满，一道光绕环跑一圈，同时一个短词在环内敲出。
```tsx
<DotRing at={T.link} from={tipPoints} color="#2457F5" light="#7FD8FA" label="linked" />
```
- 数字：飞行 12 f，起点相隔 0-4 f，圆点为高的 0.8 到 4 %；环半径为高的 36 %，每帧转 2 度；短划 23-30 f；灌色 30-33 f；光从 34 f 起用 20 f 绕环一圈；词（高的 7.5 %）从 26 f 起一帧一个字母。
- 注意事项：圆点应从画面上的某物出发（`from`）；一部影片一次。

### PillBurst
工具胶囊从一行字背后迸出，带着倾斜落在它四周；到下一行，它们受重力坠落，沿底部堆成一堆，有些落地时还在翻滚。
```tsx
<PillBurst items={[{ label: 'Notes', icon: 'StickyNote' }, ...]} at={T.tools} fallAt={T.broken} />
```
- 数字：迸出在 10 f 内落定（expo out），最后四分之一路程朝外、上升高 12 % H，从 85 % 尺寸起步，彼此相隔 0-3 f；重力每帧平方 1.4 % H，相隔 0-4 f；落地 3 f，带 2.5 % 的回弹；转动至多 60 度；堆在底边上方 6 % H；胶囊文字为高的 3 %。
- 注意事项：把那行字画在胶囊之上；名字要短；用通用图标或真实标志（`node`）。

### CellStack
白色底板上，方形单元排成一行出现，各行以渐大的圆点在下方加入，底板由一根横条长成正方形，然后各行像 loader 一样轮流点亮。
```tsx
<CellStack at={T.index} cols={4} rows={4} color="#E4572E" />
```
- 数字：第一行单元相隔 1 f，每枚在 2 f 内从 30 % 到 100 %；各行在 11、13、16 f 加入；底板在 3 f 内重新取尺寸；单元为宽的 3.6 %，间距 8.4 %；loader 从 18 f 起，各行点亮 5、4、2、3 f，前一行 55 %，其余 30 %。
- 注意事项：一行字之下的循环，绝不是那行字的唯一内容。

### SquareTunnel
一个正方形张开成环；新的正方形在环心中诞生并依次张开，每一圈都以同一速度向外生长；诞生越来越快，最后一个正方形长实、盖满画幅。
```tsx
<SquareTunnel at={T.dive} color={ACCENT} size={0.13} />
```
- 数字：第一个正方形为高的 13 %；各环每帧生长高的 6.9 %（线性）；粗 7 % H（其后每圈多 4 %）；每 5 f 诞生一枚，20 f 后每 3 f 一枚；最后一个正方形从 34 f 起，在 43 f 盖满画幅（ease-in）。
- 注意事项：从画面上已有的正方形出发（一枚瓦片、一格单元、一个按钮），绝不是从句号出发。

### CubeSplit
一枚等距立方体裂成四块，四块挥摆成一圈八块的环，环翻倒、以正面朝前落平，成为一枚像素标志，构造线从它身上划出。
```tsx
<CubeSplit at={T.mark} color="#1B2A4A" cells={[[0, 0], [1, 0], [3, 0], [3, 1], [3, 3], [2, 3], [0, 3], [0, 2]]} />
```
- 数字：驻留 7 f，晃动 3 f，10 f 裂开（14 f 时成 2 x 2），挥摆 26-31 f，翻倒 45-50 f（从 55 度俯角转到正俯视，整转一圈，模糊来自角速度），落定在 106 %、58 f 前收稳；一枚立方体为宽的 5.2 %。
- 注意事项：标志必须由网格上的单元组成；随后接 `LockupType`。

### SpiralFan
一个正方形收缩并倾斜；其下的卡片像一副牌扇开，先在一小团里紧转，然后沿一条螺旋臂散开，整团云顺时针旋转，绕着一个净空中心大范围张开。
```tsx
<SpiralFan at={T.burst} cards={tiles} count={32} color={ACCENT} />
```
- 数字：正方形在 0-3 f 收到 55 % 并倾 12 度；扇开 3-9 f；螺旋在 8-19 f 张开到高的 56 %（螺旋臂从中途起步）；云到 19 f 转过 130 度，之后每帧 0.6 度；共 1.6 圈；卡片为高的 7.5 %，从中心向外 80 到 110 %。
- 注意事项：24-40 张同一家族的卡片；中心留给一条短行。

### OrbitRing
tile（图标、卡片、芯片）沿一个扁平椭圆环绕中心物件运行：从左到右经过前方时大而清晰，绕到身后时小、柔且更暗。
```tsx
<OrbitRing at={T.world} centre={<Product />} items={apps.map((a) => <AppIcon ... />)} />
```
- 数字：椭圆横向半轴为宽的 36 %、纵向为高的 4 %；一圈 150 f；tile 在前方 112 %，在身后 62 %，背后模糊至多 4 px、强度 70 %；tile 在头 10 f 内入场，相隔 1 f。
- 注意事项：5-9 枚 tile；中心物件扛着整个场景，而前方的 tile 会从它上面经过：它的文字要短。

### DotWave
一枚发光的圆点横向张开成一排细条，像电平表一样活着，上下各有暗行；`calmAt` 让它收窄回一条安静的点线。
```tsx
<DotWave at={T.voice} calmAt={40} color="#fff" />
```
- 数字：条排在 14 f 内张开到宽的 60 %（expo out）；细条按短边 0.98 % 的间距排布、宽 0.32 %（16:9 下为宽的 0.55 % 与 0.18 %）；尖峰两帧一跳、至多到短边的 11 %（`amp`），向两端递减；四行暗行位于短边的 +-8 与 +-16 %，亮度 22 %；平息在 12 f 内收窄到 30 %。在 1080 x 1920 画幅里，电平表保持 16:9 的细条与高度；`width` 仍是宽的比例。要更低的电平表就传 `amp`，绝不要对它做 scaleY（压扁后细条糊成一团污痕）。
- 注意事项：一次只动一样东西；它是信号，不是装饰。

### WireTetra
两个圆点之间的一条发丝线在空间中转动，裂成一个三角形，升起为线框四面体，一面一面以磨砂玻璃填满，暖光在其中绽开时整体荡近。
```tsx
<WireTetra at={T.open} />
```
- 数字：转动 0-22 f，裂分 22-30 f，第四个顶点 30-40 f，各面在 40、42、44、46 f 填充，荡近 48-56 f（默认为高的 22 到 72 %，对数刻度；`size` 约在 0.8 以上时四角出画），光从 50 f 起。
- 注意事项：只放在近黑底面上；抽象开场，一部影片一次。

标志与组合字标：

### PixelMark
方形单元组成的标志以试错方式拼装（残缺的组一闪一灭），然后立住，发丝辅助线沿单元边缘伸出。`shrinkAt` 让它逐级缩小。
```tsx
<PixelMark at={T.mark} cells={MARK_CELLS} color="#fff" guides="rgba(255,255,255,0.16)" />
```
- 数字：六组残缺图样在 2、4、7、9、11、12 f；13 f 起完整；行辅助线从 6 f，列辅助线从 13 f，20 f 起稳定；`shrinkAt`：每隔一帧取 100、82、66、54 %。
- 注意事项：只用单元，底面单一平坦；拼词用 `DotWord`。

### TumbleLockup
应用 tile 从一个点长大，带倾斜与过冲，字形从第一帧就在其上，同时名字的字母每隔两帧翻滚进来，小而倾斜，以墨色升入位置。
```tsx
<TumbleLockup at={T.lockup} name="Tandem" glyph={<Glyph />} color={BRAND} ink="#1B1416" />
```
- 数字：tile 在 6 f 内到 122 %，10 f 前回到 100 %，转动 15、-8、0 度；字形从第 0 帧就骑在 tile 上（10 f 前为 tile 的 80、106、100 %：tile 绝不空着翻滚）；字母从 1 f 起、相隔 2 f、每个 4 f（50 到 100 %，倾斜 14 度，自右 0.3 em、低 0.25 em 处来），从它们的第一帧起就是墨色；`born` 给它们一个起始颜色（绝不用强调色：字母先落进强调色再变过来，会被读作一次颜色跳变）。
- `size` 默认为画幅短边的 10 %（16:9 与 1080 x 1920 画幅下都是 108 px）；tile 是它的 1.25 倍。
- 注意事项：字母在动，但名字的字距从不收拢。

### LockupType
标志驻留，然后一次滑动左移，名字在其旁逐个出现（约一帧半一个字母），组合字标收在居中。标志可以在驻留期间继续搭建（`mark` 是 0..1 的函数）。
```tsx
<LockupType at={T.lockup} name="Halden" mark={(p) => <Mark p={p} />} markW={128} hold={16} />
<LockupType ... per={0} />   // the name on one frame, the lockup sliding to centre in 10 f
```
- 数字：标志从驻留结束时起，一次性滑到最终位置，用 12 f（`glide`；自静止出发，临界阻尼，长尾巴）；字母在滑动过半后的 1、2、3、5、6、8 f 处出现，之后相隔 1.4 f，在一个几乎已静止的标志旁敲出；此后再无一物移动；间距为字号的 0.32。`recentre="letter"` 是旧式（字母从驻留结束时起，每个字母的份额用 5 f 滑入，标志随每个字母向左挪一步）。
- 函数式的 `mark` 在 `at` 帧就收到前进了一步的 `p`（1/build，然后到 `at + build - 1` 为 1）：请依据 `p` 把 tile 与字形一起画出来，让它的第一帧绝不是一块空底板或一个残桩。
- 注意事项：字母按名字的最终字距硬切出现；绝不出现宽字母收拢，也绝不淡入。

### ConstructType
名字以设计工具摆放文本框的方式排布：两枚手柄、一条发丝线、一个分步向右张开的方框，名字敲进框里，每个字母先淡后墨。
```tsx
<ConstructType at={T.lockup} name="Gridwell" line="rgba(20,21,25,0.35)" />
```
- 数字：圆点在 0 f，发丝线 2-5 f，方框在 7-11 f 达到 4、12、30、62、100 % 宽，从 12 f 起每 1.3 f 一个字母，先淡 3 f。
- 注意事项：轮廓与手柄保持安静；名字才是主角。

### MarkCondense
标志的位置先以蓝图画出（一枚发丝线 tile、一个带圆心的构造圆、角部手柄）；真正的标志从一团会变深、变锐的浅色斑驳模糊里由内凝聚出来；蓝图淡去。
```tsx
<MarkCondense at={T.icon} mark={<BrandTile name="..." size={300} />} size={324} line="#3C8DF0" />
```
- 数字：蓝图在 0-6 f 画出；标志从 8 f 起，13 f 内模糊从其尺寸的 9 % 收到 0、亮度从 1.9 到 1（expo out），头 8 f 带斑驳；蓝图在 22-30 f 淡去。
- 注意事项：标志用真的；蓝图在安静的浅底上只保持一种细细的蓝色。

### MarkDolly
标志作为挤出倒角实体的极近景拉远并转动，直到整个标志立在画幅中，然后切成平面的标志。
```tsx
<MarkDolly at={T.mark} flat={ARCH_SVG(flatSize(H))} />                       // the invented default: an arch on a step
<MarkDolly at={T.mark} arms={[{ points: [[...]], color: BRAND }, ...]} flat={<Mark size={flatSize(H)} />} />
```
- 数字：摄影机在 26 f 内从 1.15 到 7 单位（对数刻度，expo out），位于下方 18 度；偏航从 28 到 12 度；在 `dur` 切到 `flat`。
- 注意事项：software GL；浅底上一个实体；给标志一个 `id`。`flat` 按 `flatSize(H)` 绘制（横跨 2 单位的标志最终为高的 47 %），让切镜保持尺寸。

### PlateSqueeze
满幅色场先从两侧、再从四边压进，收进标志周围小小的应用图标底板，身后留下几帧自己的一级残阶。
```tsx
<PlateSqueeze at={T.squeeze} color={BRAND} mark={<Mark size={70} />} plate={0.124} />
```
- 数字：先只压两侧 6 f（宽的 98、96、90、84、76、66 %），然后四边一起，走在一条连续曲线上（关键帧以 `chain` 相连：速度渐起，在 f7 附近达到峰值，落在一条尾巴上，f11 时 99 %，f15 静止）；残阶在 6-9 f；标志随宽度从 1.8x 到 1x。
- 注意事项：色场就是整块底面，只用一种平坦的颜色。

### PixelIris
一圈方形像素从一点张开，疾速掠过四角；其内的下一场景由大而柔落定成清晰。
```tsx
<PixelIris from={<Busy />} to={<Wordmark />} at={T.brand} colors={[DEEP, BRAND, NEAR_BLACK]} />
```
- 数字：8 f；环外缘为高的 6、25、55、75、95、112、130、150 %，内缘为 0、8、33、55、75、92、110、130 %；像素为高的 2.8 %；其内的场景从 120 % 加 8 px 模糊，到 5 f 变锐。
- 注意事项：像素色调取自下一场景；一部影片一次。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-objects`），以及只看那一件的命令：它的帧合在一张静帧里（在影片项目里运行；要看动起来的版本用 `render --film library-objects --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| TilePop | `library-objects` | 0-59 | `node scripts/frames.mjs library --strip TilePop` |
| DealtStack | `library-objects` | 60-99 | `node scripts/frames.mjs library --strip DealtStack` |
| BlobMerge | `library-objects` | 100-147 | `node scripts/frames.mjs library --strip BlobMerge` |
| LockupType | `library-objects` | 148-197 | `node scripts/frames.mjs library --strip LockupType` |
| CubeSplit | `library-objects` | 198-281 | `node scripts/frames.mjs library --strip CubeSplit` |
| SquareTunnel | `library-objects` | 282-335 | `node scripts/frames.mjs library --strip SquareTunnel` |
| PixelMark | `library-objects` | 336-375 | `node scripts/frames.mjs library --strip PixelMark` |
| TumbleLockup | `library-objects` | 376-411 | `node scripts/frames.mjs library --strip TumbleLockup` |
| DotRing | `library-objects` | 412-473 | `node scripts/frames.mjs library --strip DotRing` |
| CurlRing | `library-objects` | 474-551 | `node scripts/frames.mjs library --strip CurlRing` |
| PillBurst | `library-objects` | 552-623 | `node scripts/frames.mjs library --strip PillBurst` |
| CellStack | `library-objects` | 624-663 | `node scripts/frames.mjs library --strip CellStack` |
| DiagonalStream | `library-objects` | 664-713 | `node scripts/frames.mjs library --strip DiagonalStream` |
| BlockPrint | `library-objects` | 714-753 | `node scripts/frames.mjs library --strip BlockPrint` |
| MarkDolly | `library-objects` | 754-789 | `node scripts/frames.mjs library --strip MarkDolly` |
| PixelatePortrait | `library-objects` | 790-813 | `node scripts/frames.mjs library --strip PixelatePortrait` |
| PlateSqueeze | `library-objects` | 814-839 | `node scripts/frames.mjs library --strip PlateSqueeze` |
| PixelIris | `library-objects` | 840-865 | `node scripts/frames.mjs library --strip PixelIris` |
| ConstructType | `library-objects` | 866-899 | `node scripts/frames.mjs library --strip ConstructType` |
| MarkCondense | `library-objects` | 900-935 | `node scripts/frames.mjs library --strip MarkCondense` |
| DotWave | `library-objects` | 936-987 | `node scripts/frames.mjs library --strip DotWave` |
| OrbitRing | `library-objects` | 988-1047 | `node scripts/frames.mjs library --strip OrbitRing` |
| WireTetra | `library-objects` | 1048-1123 | `node scripts/frames.mjs library --strip WireTetra` |
| SpiralFan | `library-objects` | 1124-1167 | `node scripts/frames.mjs library --strip SpiralFan` |
| SlotSwap | `library-objects` | 1168-1221 | `node scripts/frames.mjs library --strip SlotSwap` |
| CardDrift | `library-objects` | 1222-1281 | `node scripts/frames.mjs library --strip CardDrift` |

<!-- /library:reel -->
