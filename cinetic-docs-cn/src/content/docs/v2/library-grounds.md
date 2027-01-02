---
title: "素材库：底面"
---

# 素材库：底面

**用途**： 影片各场景立足的底面及其运动方式，每一款都是一个设计预设的底面。优先取用 `HairlineGrid`（干净浅色的产品）、`TechGrid`（夜晚与技术感）、`PhotoPlate`（只用于用户给的或产品自己的图片，且过了[图片基准](/v2/motion-imagery#house-rules)）、`OrbitLines`（米色底上的安静陈述）与 `IsoFloor`（带方块的海报色场）。不在本册：作为接场的底面更换（`TileFlood`、`PixelStair` 在 [turns](/v2/library-turns)）、辉光（`GlowBars` 在 [fx](/v2/library-fx)）、淡渐变与壁纸。本册多数底面只在静帧上检验过；各自的注意事项有注明。别处的近邻：`IsoFloor` 与 `FloorTilt`（camera）、`PlanetRim` 与 `PlanetPull`（camera）及 `GlowBars`（fx）、`DotLattice` 与 `DotScreen`（fx）相邻；见 [library.md](/v2/library#near-neighbours-across-categories) 与 [底面与外观](/v2/library#a-ground-and-a-look)。

经过设计的背景及其运动方式：随物件变化的平坦底面、会呼吸的网格或图案、用影片自己的材料搭出的底面。绝不是淡渐变，也绝不是漂移的壁纸。每件素材住在 `src/kit/library/grounds/`（一件一文件，以它命名），目录条目在 `src/kit/library/catalog/ground.ts`（`category: 'ground'`），并在 `library-grounds` 样片带里占一个 segment（`src/films/library/ReelGrounds.tsx`）；`frames.mjs library --category ground` 会列出它们。新增素材按 [library.md](/v2/library#how-to-add-a-piece) 的清单来；下面两张表由目录生成。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [HairlineGrid](#hairlinegrid#hairlinegrid) | build, idle | 40 f | 一块白色画布，1 px 细线从中心交叉点长出，交叉点上有微小标记，强调色方块随剪辑逐格跳跃 | 干净的产品或开发者品牌，唯一强调色是一件工具标记；衬线外观下用纸纹网格，巨字下用坐标网格 |
| [TechGrid](#techgrid#techgrid) | build, idle | 48 f | 黑底，虚线从中心画出，交叉点上是方形刻度（几处用同一信号色），还有一枚绕主体自绘的细环 | 夜晚的技术感或活动影片：一个词、一张照片或一张卡被制图台框住 |
| [DotLattice](#dotlattice#dotlattice) | build, idle | 30 f | 黑底上环形、圆形或方形圆点的细密点阵，从一点成波填满，内部被缓慢移动的光斑点亮，为文字留出一块柔圆空地，圆点朝它缩小 | 屏幕材料的影片（LED、像素）：一行字或一页纸下的底面，或用圆点搭出的第一个节拍 |
| [HalftoneField](#halftonefield#halftonefield) | idle, emphasis | 46 f | 浅色场，单一平涂墨色的圆形半调网点，带黑色簇团；每次更换时簇团改变，墨色缓变到下一种 | 垫在一行驻留的字下面，旁边之物按驻留的节拍变化（色场取每一步的颜色） |
| [PlanetRim](#planetrim#planetrim) | enter, exit | 30 f | 黑底上，一颗深色行星自画面下缘升起：一线细桃色边弧、内侧一道焦痕色带、边弧上方一点暖光；按 ease-in 沉下 | 黑色影片里垫在产品名或一句主张之下，只用一次（片头字幕或片尾卡） |
| [OrbitLines](#orbitlines#orbitlines) | enter, idle | 22 f | 暖色平涂底上，两枚大于画幅的细线圆先合为一体，再分开，成对旋转并持续缓慢转动 | 米色底上垫在安静陈述之下，让空底面从不静止 |
| [CobaltArcs](#cobaltarcs#cobaltarcs) | idle | 60 f | 一块平涂饱和蓝，画幅下方一点周围有安静的同心细线弧，缓慢向外扩宽 | 玻璃卡片与通知的品牌色底面 |
| [PhotoPlate](#photoplate#photoplate) | idle, emphasis | 60 f | 一张满幅出血的照片缓慢推近，细白轮廓形状在其上绘出，一次随事件缓入的重新调色 | 用户给的或产品自己的照片作为世界：玻璃界面之下，平静色带上的文字之下，轮廓线框住主体 |
| [CuttingMat](#cuttingmat#cuttingmat) | idle | 60 f | 俯视的桌面：带网格的板岩色裁切垫、一条桌沿、横过两者的百叶窗阴影，缓慢推移 | 拼贴或纸感外观：瓦片、贴纸与卡片摆在一张看起来真实的桌上 |
| [GhostWord](#ghostword#ghostword) | idle | 30 f | 浅色平涂底面，一个比底面浅几个百分点的巨字，被画幅裁切并横向漂移 | 长片的常驻底面，品牌词成为小字之下的纹理 |
| [FourUp](#fourup#fourup) | loop | 120 f | 画幅分成四块面板，各自按自己的循环长度与相位播放自己的场景，四者永不同时切换 | 作品集 tile 或社交循环画面，一眼看尽一批作品 |
| [IsoFloor](#isofloor#isofloor) | build | 24 f | 平涂海报色场，画深一档的网格，从正对镜头倾斜成等距地板，瓦片躺在上面或隆起成方块 | 海报色影片里方块、板材与标签立在底面上的一段 |

<!-- /library:pieces -->

## 各个底面

每个底面都是一层满幅图层：放在场景最前，内容置于其上。尺寸来自画幅（`useVideoConfig`），因此竖幅影片同样可用。`at` 是搭建开始的帧（线网格上的 `-1` 表示从第 0 帧起整幅呈现）。

### HairlineGrid

一块白色画布，1 px 细线从中心交叉点长出（先画中线，其后每条晚 2 f，各 16 f），交叉点上有微小标记（`diamond`、`dot`、`cross`、`none`）。`blocks` 个强调色方块填进单个格子，每 `step` 帧（6）跳到相邻格子，各踩各的节拍，避开中心附近文字所在的 `clear` 框。`cell` 取画幅高 0.13 是版式网格，0.028-0.031 是坐标或纸纹网格；`dash`（1080 下的 px）让线变虚线；`drift` 让画布像镜头掠过般滑动。

```tsx
<HairlineGrid at={T.open} blocks={5} accent={ACCENT} clear={[2, 1]} />
```

注意事项：线条与底面保持约 10 % 的色差；只用一种强调色，当作标记用。

### TechGrid

黑底（#050506），格子取画幅高 0.22，虚线规则线 6/6 从中心画出，交叉点上是 3 px 方形刻度（每 `signalEvery` 处有一个用 `signal` 色），可选 `ring`（1 px，半径为画幅高 0.45）在 30 f 内画到 `sweep` 度。在它上面框住一个词、一张角上有刻度的照片或一张终端卡。

```tsx
<TechGrid at={0} color="#4A4E57" tick="#F0F0F0" ring={{ at: 18, r: 0.42, sweep: 300, color: '#E3A04E' }} />
```

注意事项：只用一种信号色，占画幅不到 3 %；旁边标签要小，用句首大写。

### DotLattice

点阵屏当作底面：环形、圆形或方形圆点在 1080 下相距 12 px（`pitch` 0.011），直径为间距的 0.6，未点亮时是 `color` 的 9 %；`pools` 个点亮区域（0.35 个画幅高）把圆点提到 `lit` 并缓慢游移；`fill` 让圆点从一点成波涌入（波前在 `dur` 24 f 内穿过，每颗圆点 4 f 内弹出）；`hole` 在中心为那行字清出一块圆角空地（以画幅比例给出，10 f 内张开）：其中没有圆点，越过边缘圆点在 0.7 倍半尺寸的距离内长回全尺寸，让那行字坐在点阵里，绝不坐在黑盒上。

```tsx
<DotLattice color="#FFB25C" shape="round" base={0.26} lit={0.65} fill={{ at: 0, dur: 24 }} hole={{ at: 30, w: 0.4, h: 0.17 }} />
```

注意事项：光在圆点里，绝不在其上罩一层雾。

### HalftoneField

浅灰色场（#E6E6E6），圆形半调网点在 1080 下相距 27 px，大小由柔和色调给出，用当前色板的墨色（默认一种平涂墨色；两三种时从左上走向右下），场内约 `coverage` 面积上有黑色簇团。`swaps` 列出的每一帧，一组新簇团切入，墨色在 `blend` 帧（6）内缓变到下一套色板；驻留 12 f 以上的更换能撑住一行驻留的字，让旁边之物在其中变化。

```tsx
<HalftoneField swaps={[24, 40, 56, 72]} />
```

注意事项：那行字坐在一块素净的背板上，绝不坐在网点上；各墨色明度相近，更换间隔 12 f 以上（更快的更换，或深墨后接浅墨，会频闪）。

### PlanetRim

黑底上，一颗深色行星（半径为画幅高的 1.1 倍）自画面下缘升起：边弧顶端 4 f 内走完行程的 60 %，12 f 到 75 %，18 f 到 85 %，30 f 落定（陈述之下 `top` 0.80，片尾卡之下 0.62）；边弧上方一道暖雾，向上约 0.2 个画幅高处淡出，从 4 f 起在 20 f 内成形；`radius` 2.4 给出片头字幕更平缓的弧；焦痕色带在边弧内侧峰值处达画幅高的 0.11；`sinkAt` 让它在 11 f 内沉下（ease-in）。`fromX` 让它从一个角落升起。

```tsx
<PlanetRim at={6} top={0.62} sinkAt={84} />
```

注意事项：一部影片一颗行星，垫在名字或主张之下；绝不单独当辉光用。

### OrbitLines

两枚 1 px 圆（米色上是 #D9D7D2，半径为画幅宽的 0.32）在 2 f 内作为一体淡入，7 f 内（expo out）纵向分开到相距画幅高的 0.7，11 f 内（expo out）成对旋转 60 度，然后每帧继续转 0.15 度。米色上安静陈述的底面。

```tsx
<OrbitLines at={2} color="#BEB9AE" count={3} />
```

注意事项：极淡且多半在画外；文字那一行才是主体。

### CobaltArcs

一块平涂饱和蓝（#2140D9），画幅下缘下方 0.25 个画幅高的一点周围有同心细线弧（22 % 白的 2 px，相距 0.12 个画幅高），每帧扩宽 0.0016 个画幅高；在 `at` 上它们从中心向外画出，约 20 f。其上的玻璃卡片：14 % 白、25 % 白的 1 px 边缘、`softShadow(5, ground)`。

```tsx
<CobaltArcs at={0} />
```

注意事项：蓝色保持平涂；中心不要更亮，下缘不要辉光。

### PhotoPlate

一张满幅出血的照片推近（scale 1.04，每秒 +0.006），由 `grade` 调色（影片每张图片共用一个 CSS filter）。`shapes` 在其上绘出 1.5 px 白色轮廓，各 14 f（一个矩形旁边一个圆、一枚胶囊、一环：以画幅比例给出）；`tint` 从 `tint.at` 到 `tint.until` 在其上叠乘一种颜色（一种状态：错误、警告），在 `tint.fade` 帧（10，绝不低于 8）内缓入缓出，`amount` 取 0.45，让光线从不跳变。玻璃面板（Frost）与编辑感文字（Gallery）的底面，遵守同一条图片规则：库存照片绝不当作壁纸，其上的文字坐在一条平静色带上，绝不坐在底板上。

```tsx
<PhotoPlate src={photo} at={0} shapes={[{ kind: 'rect', x: 0.43, y: 0.5, w: 0.13, h: 0.3, at: 10 }, { kind: 'circle', x: 0.57, y: 0.5, w: 0.15, h: 0.27, at: 16 }]} tint={{ at: 54, until: 78, color: '#C8321E', amount: 0.5, fade: 10 }} />
```

注意事项：重新调色需要画面上的理由；轮廓线框住主体，绝不框一个词。

### CuttingMat

俯视的板岩色裁切垫（网格每 3.7 % 画幅高一道，每第五条更粗，一道 45 度辅助线），转过 3 度，一边留一条暖色桌沿，百叶窗阴影横过垫子与桌沿（`blinds` 0.32，条带宽 8 % 画幅高，边缘柔和），整张桌面每秒推移 0.6 % 画幅高。把瓦片、贴纸与卡片摆在上面，配上同一扇窗投下的短接触阴影。

```tsx
<CuttingMat />
```

注意事项：文字不要落在阴影条带上。

### GhostWord

浅色平涂底面，一个巨字（`size` 为画幅高的 1.15 倍，默认衬线斜体）比底面浅几个百分点，被画幅裁切，每帧漂移 0.5 px，柔化 2 px。长片的常驻底面，前面摆小字。

```tsx
<GhostWord text="harbour" at={0} />
```

注意事项：如果幽灵字比前面那行字还先被读出来，就是太重了。

### FourUp

四块半尺寸面板，各放一个你自己的满幅场景，各按自己的循环长度（`loops`，90-150 f）与相位（`phases`），可以紧贴（`gutter` 0）或留 4 px 沟槽与 8 px 圆角。这些偏移让四块面板永不同帧切换。

```tsx
<FourUp loops={[96, 120, 84, 108]} phases={[0, 31, 57, 14]} panels={[<PanelA key="a" />, <PanelB key="b" />, <PanelC key="c" />, <PanelD key="d" />]} />
```

注意事项：一块面板承载文字；把相位铺开，任何两处切换不落在 6 f 之内。

### IsoFloor

平涂海报色场，网格深 12 %（格子为画幅高的 1/6），12 f 内 in-out 倾斜成等距地板（后仰 55 度，环转 -22 度，scale 1 到 0.9；中间 4 f 走完约 60 %），隔一枚长焦镜头看，近乎正交；`flatAt` 把它倾回来；`tiles` 躺在地板上（格子从中心交叉点数起；格子里的 `lift` 把一块隆起成方块，侧面深一档），`pan` 平移它；以投影 SVG 绘制，渲染很快。

```tsx
<IsoFloor at={14} field="#FF6B1A" tiles={[{ x: -2, y: -2, color: '#0B0B0C' }, { x: 0, y: -2, color: '#FFFFFF', lift: 0.8 }, { x: 1, y: 0, w: 2, color: '#0B0B0C' }]} />
```

注意事项：色场经剪辑或满铺改变，绝不淡变；纵深来自其上之物的各个面，不要阴影。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-grounds`），以及只看那一件的命令：它的帧合在一张静帧里（在影片项目里运行；要看动起来的版本用 `render --film library-grounds --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| HairlineGrid | `library-grounds` | 0-95 | `node scripts/frames.mjs library --strip HairlineGrid` |
| TechGrid | `library-grounds` | 96-191 | `node scripts/frames.mjs library --strip TechGrid` |
| DotLattice | `library-grounds` | 192-287 | `node scripts/frames.mjs library --strip DotLattice` |
| HalftoneField | `library-grounds` | 288-377 | `node scripts/frames.mjs library --strip HalftoneField` |
| PlanetRim | `library-grounds` | 378-477 | `node scripts/frames.mjs library --strip PlanetRim` |
| OrbitLines | `library-grounds` | 478-567 | `node scripts/frames.mjs library --strip OrbitLines` |
| CobaltArcs | `library-grounds` | 568-657 | `node scripts/frames.mjs library --strip CobaltArcs` |
| PhotoPlate | `library-grounds` | 658-747 | `node scripts/frames.mjs library --strip PhotoPlate` |
| CuttingMat | `library-grounds` | 748-837 | `node scripts/frames.mjs library --strip CuttingMat` |
| GhostWord | `library-grounds` | 838-927 | `node scripts/frames.mjs library --strip GhostWord` |
| FourUp | `library-grounds` | 928-1047 | `node scripts/frames.mjs library --strip FourUp` |
| IsoFloor | `library-grounds` | 1048-1137 | `node scripts/frames.mjs library --strip IsoFloor` |

<!-- /library:reel -->
