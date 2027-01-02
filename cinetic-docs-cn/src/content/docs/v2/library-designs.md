---
title: "素材库：设计预设"
---

# 素材库：设计预设

**用途**： 把整套外观记成 token，连同与之配套的底面和素材。优先取用 `Quiet`（一句逐渐长出的陈述）、`Drafting`（结构与一个响亮的颜色）、`Cream`（做一件事的助手）、`Ember`（黑暗与一道光）与 `Gallery`（人及其作品）。不在本册：运动（预设什么也不动；它的 `moves` 点名素材）、紫色或绿色的外观、淡渐变底面。预设只在设计样片带上展示，还没有在整部影片上试过。每款配哪些底面与文字动作：[底面与外观](/v2/library#a-ground-and-a-look)。

命名的外观，记成带类型的 token 对象（`Design`：palette、grounds、type scale 与 weights、radii、shadow recipe、stroke、texture），影片将其铺进自己的 token（`const W = { ...Quiet.palette, radius: Quiet.radii.card }`）。一个预设就是一件素材：`designs/Quiet.ts` 里的 `export const Quiet: Design = { ... }`。每件素材住在 `src/kit/library/designs/`（一件一文件，以它命名），目录条目在 `src/kit/library/catalog/design.ts`（`category: 'design'`），并在 `library-designs` 样片带里占一个 segment（`src/films/library/ReelDesigns.tsx`）；`frames.mjs library --category design` 会列出它们。新增素材按 [library.md](/v2/library#how-to-add-a-piece) 的清单来；下面两张表由目录生成。

它的样片带 segment 把它放在 `<DesignSwatch design={Quiet} />` 上展示（预设的底面、一张用它的 surface 的卡、用它的墨色的字号层级、色板化作芯片）；`Design` 与 `DesignSwatch` 在 `designs/_shared.tsx` 里。预设是一副起手外观，绝不是影片的想法：世界仍然来自产品（[worlds.md](/v2/worlds)）。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [Drafting](#drafting#drafting) | build | 75 f | 一块白色画布，安静的细线画出格律，黑字，一种饱和强调色只当工具标记，加一次满铺 | 想要结构与一个响亮颜色的产品或开发者品牌 |
| [Blockprint](#blockprint#blockprint) | build | 75 f | 按章节更换的平涂海报色场，更深一档的网格倾斜成等距地板，板材靠自己的面受光，小写词 | 用方块与色场讲述的基础设施或数据产品 |
| [Nightdesk](#nightdesk#nightdesk) | build | 75 f | 一张黑色制图台：虚线规则线、方形刻度、一枚细环、白色的技术感文字、极小的数据标签、一种信号色 | 有照片与仪表盘要框住的开发者、活动或夜晚影片 |
| [Ember](#ember#ember) | build | 75 f | 纯黑与一道可见光源的暖光，白字，带细线边的深色玻璃芯片，关键词上琥珀色 | 用黑暗与一道光讲述的语音、模型或高端产品 |
| [Gallery](#gallery#gallery) | build | 75 f | 米色底面，一种调色的暖调纪实照片，一种深墨，平涂胶囊与圆角瓦片，照片上绘出的白色轮廓，一种细体字 | 讲人及其作品的品牌影片 |
| [Quiet](#quiet#quiet) | build | 75 f | 白色或中性灰的舞台，中线上放一句话，图片嵌进行内，带柔阴影的轻量 UI，一个蓝词 | 故事是一句逐渐长出的陈述的说明影片 |
| [Cream](#cream#cream) | build | 75 f | 暖米色底面，安静的 grotesk 陈述，问候语用正文衬线体，忠实的浅色 UI，一种大地色强调，两枚缓转的淡圆 | 展示做完一件事全过程的助手或写作产品 |
| [Folio](#folio#folio) | build | 75 f | 纸灰底上淡网格中的大字衬线声腔，编辑感图片满幅出血，角标与手柄用一种陶土色强调 | 以衬线体为声腔的图像或时尚产品 |
| [Pixel](#pixel#pixel) | build | 75 f | 每个场景都用同一种屏幕材料：黑底上的圆点、一片半调场、点阵写出的词，一个场景内点距恒定 | 一支短的表达性文字影片，或一支关于屏幕的钩子短片 |
| [Sketchbook](#sketchbook#sketchbook) | build | 75 f | 暖纸，百叶窗阴影下的板岩色裁切垫，一种干刷马克笔色，带短阴影的瓦片与贴纸，正中央一个主字 | 该有手工感的黑客松、创客或拼贴影片 |
| [Cobalt](#cobalt#cobalt) | build | 75 f | 一整块平涂群青作底面，带淡弧，带细线边的白色玻璃卡，句首大写的大标题 | 品牌就是一种饱和蓝的创作者或电商产品 |
| [Frost](#frost#frost) | build | 75 f | 用户给的照片或实拍作底面，其上覆磨砂玻璃胶囊与面板、透出图片，白字，一枚黑色发送按钮 | 用户给了图片时的消费级助手，落在世界里（天空、旅行、健康） |
| [Tray](#tray#tray) | build | 75 f | 浅灰虚空上看起来真实的物件：一只带受光斜边的白托盘、方圆插槽，细体衬线引句下的加粗 grotesk 词 | 把应用与工具当作物件的开场，收在组合字标上 |
| [Shout](#shout#shout) | build | 75 f | 紧凑的加粗 grotesk，行与行叠压并被画幅裁切，用小字衬出尺度，平涂标签旋转 -3 度，一次红色满铺，一幅坐标网格 | 文字即画面的机构或发布片收尾 |

<!-- /library:pieces -->

## 各个预设

预设是一副记成 token 的起手外观。把需要的铺进影片自己的 token 与 theme：

```tsx
import { Drafting, HairlineGrid, lightUI, softShadow } from '../../kit';
const D = Drafting;
const ui = { ...lightUI, accent: D.palette.accent, ink: D.palette.ink, font: D.type.font, radius: D.radii.card, shadow: softShadow(D.shadow.card, D.palette.ground) };
// the ground that goes with it: D.groundPiece ('HairlineGrid')
```

每个 `Design` 带有 `palette`、`accents`（该外观允许的其他色）、`grounds`（按使用顺序）、`groundPiece`（与之配套的素材库底面）、`type`（字体、1080 下的 px 字号、字重、字距、一个 `display` 字号、一枚 `second` 字体及其唯一角色、`case`）、`radii`、`shadow`（卡片与主视觉的 softShadow 档位）、`stroke`、`texture`、`spacing`（margin、gap、padding）、`picture`（圆角与每张图片共用的那档调色）和 `moves`（运动方式契合的素材库素材件）。`DesignFrame` 用任意预设画出一片设计好的版面（一句陈述、一张卡、一张图与一个标识占位）；样片带用它展示每一款预设。它的卡片文字绝不低于 `minText`（1080 下 30 px），无论该外观自己的正文与标签字号是多少，让卡片在画幅里读得清；`DesignFrame` 的 `plate`（Drafting 的方块与 Sketchbook 的裁切垫上一张白色纸签）是为样片带的展示块准备的，不是影片的范本：在影片里，文字坐在底面上。预设里的字号都是在全分辨率帧上量出来的：一句安静的陈述占画幅高 4.5-6 %，不是缩略图里看起来的 2 %。

没有一款预设带紫色或绿色，也没有一款带淡渐变底面；需要这些的外观不在这里。

### 陈述字号

每款预设把自己的陈述字号给成画幅高的比例（`type.sizes`），用该外观自己的比例；`statementSize(design, text, height)` 按那一行的词数挑一档，`DesignFrame` 用的就是它。

| 预设 | 5-6 词 | 3-4 词 | 1-2 词 |
|---|---|---|---|
| Drafting | 0.052 | 0.075 | 0.17 |
| Blockprint | 0.07 | 0.10 | 0.12 |
| Nightdesk | 0.055 | 0.067 | 0.12 |
| Ember | 0.055 | 0.075 | 0.10 |
| Gallery | 0.045 | 0.08 | 0.11 |
| Quiet | 0.05 | 0.056 | 0.16 |
| Cream | 0.044 | 0.05 | 0.08 |
| Folio | 0.07 | 0.09 | 0.25 |
| Pixel | 0.055 | 0.06 | 0.28 |
| Sketchbook | 0.07 | 0.11 | 0.13 |
| Cobalt | 0.085 | 0.13 | 0.22 |
| Frost | 0.05 | 0.06 | 0.12 |
| Tray | 0.09 | 0.14 | 0.19 |
| Shout | 0.12 | 0.185 | 0.21 |

这些比例是各外观的倾向，不是影片的字号：在影片里，陈述按词数取 [type.md](/v2/type#2-size-by-word-count) 的字号（绝不低于 64 px），这些比例只说明一款外观偏向哪边。画面繁杂时，陈述移到底面上或画面的一条平静色带上；绝不在它下面垫底板（[不需要的卡一律不做](/v2/motion-cards-ui#house-rules)）。

### Drafting

白底，1 px 细线 #E5E5E5（HairlineGrid，格子为画幅高的 13 %），黑字 56 px Inter 450、-0.02 em，圆角 0，一种强调色（cobalt #2A4BF2；允许橘色与信号黄）占画幅的 4-6 %，以及一次满铺，配一句 240 px 的主张。注意事项：只用一种强调色，当作标记用。

### Blockprint

按章节更换的平涂海报色场（橘 #FF6B1A、cobalt、天蓝 #D6E8F7、黑、骨白），深 12 % 的网格倾斜成等距地板（IsoFloor），110 px 的小写词一行一句错落排开，直角的 mono 标签，无圆角，无阴影。注意事项：色场经剪辑或满铺改变，绝不淡变。

### Nightdesk

黑底 #050506，格子为画幅高的 22 %，虚线规则线 #303238，3 px 刻度，一枚细环（TechGrid），Geist 500、72 px，mono 的小数据标签，一种琥珀色信号（#FFB020；允许电光蓝）占画幅不到 3 %。注意事项：标签用句首大写，绝不拉开字距的全大写。

### Ember

纯黑，一道带光源的暖光（PlanetRim），白字 Inter 550、80 px，深色玻璃芯片 #141414、12 % 白的 1 px 边缘、圆角为芯片高的 28 %，一种暖强调色 #F07A32 与琥珀色的关键词。注意事项：光要属于一件物件。

### Gallery

米色 #F2ECE3，深墨 #1D2B45，一种细体字（Inter 300，钩子句 88 px），一种调色的暖调照片，胶囊与瓦片圆角 28 px，照片上绘出的细白轮廓（PhotoPlate `shapes`），杏色与天蓝作平涂形状；无阴影。注意事项：只配用户自己的照片或过了[图片基准](/v2/motion-imagery#house-rules)的产品图片；每张照片共用一种调色；影片里陈述字号在 430 以上。

### Quiet

白底（或 #EDEDED），中线上一行 60 px Inter 500 的字，图片嵌进行内，带细线边的胶囊，卡片圆角 20 px、softShadow 2，一个蓝色关键词占画幅不到 1 %。注意事项：舞台上不放任何别的东西。

### Cream

米色 #F4F1EA，两枚旋转的细线圆（OrbitLines），Inter 420 陈述 48 px，衬线的问候语与字标，白色输入框圆角 14 px、#E6E3DE 边线，砖红强调色 #A8432A 只用在发送按钮与标识上。注意事项：衬线体只担当一个角色；各行结尾不加句号。

### Folio

纸灰 #E9E9E6，每 34 px 一道淡网格（HairlineGrid，cell 0.031），Newsreader 500 陈述 100 px，巨字 220-380 px，陶土色 #C8553D 的角标与手柄，图片满幅出血、方正面貌。注意事项：只给以衬线体说话的品牌；UI 仍用 Inter。

### Pixel

黑底，12 px 间距的点阵（DotLattice）或 27 px 间距的灰色半调场（HalftoneField），LED 色为 coral、黄、青与白，Inter 500、64 px，词经素材库的 DotWord 与 LightWord 以点阵写出。注意事项：一个场景一种间距。

### Sketchbook

暖纸 #F3F1EC，百叶窗阴影下的板岩色裁切垫（CuttingMat），一种马克笔色（橘 #FF6A1F），主字 120 px Inter 600，瓦片圆角 10 %、旋转 -25 到 25 度、带短阴影。注意事项：手感体现在笔触里（工具包的 `Stroke`），陈述绝不用手写字体。

### Cobalt

平涂群青 #2140D9，带淡弧（CobaltArcs），白色玻璃卡（14 % 白、25 % 白的 1 px 边缘、softShadow 5、圆角 22 px），标题 140 px Inter 450、句首大写。注意事项：蓝色保持平涂；玻璃卡只当真实界面用。

### Frost

一张照片或一段实拍当作底面（PhotoPlate），其上覆磨砂玻璃（16 % 白、20 px 背景模糊、30 % 白的 1 px 边缘），胶囊高为画幅高的 6 %，面板圆角 30 px，白字 Inter 500、64 px，一枚黑色圆形发送按钮。注意事项：只配用户给的或过了[图片基准](/v2/motion-imagery#house-rules)的产品图片；玻璃是真实界面（助手的输入框、它的答复），绝不当一行字的底板；没有这样的图片就换一款外观。

### Tray

浅灰虚空 #DADADD，一只带受光斜边的白托盘，圆角 22 % 的方圆插槽、带内阴影，一个加粗小写 Inter 700 词 150 px（-0.045 em）垫在 Newsreader 引句之下，一种灼热强调色 #FF5A36 落在加粗词上；素材库的 GhostFill 填进插槽。注意事项：接触阴影要柔，绝不要硬边。

### Shout

白底带坐标网格（HairlineGrid，cell 0.028），Inter 700、200 px、-0.055 em、行距 0.86 让行与行叠压，被画幅裁切，角落里的小字，平涂标签旋转 -3 度，一次红色满铺 #E8322B。注意事项：用画幅裁切，绝不用方框裁切。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-designs`），以及只看那一件的命令：它的帧合在一张静帧里（在影片项目里运行；要看动起来的版本用 `render --film library-designs --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| Drafting | `library-designs` | 0-74 | `node scripts/frames.mjs library --strip Drafting` |
| Blockprint | `library-designs` | 75-149 | `node scripts/frames.mjs library --strip Blockprint` |
| Nightdesk | `library-designs` | 150-224 | `node scripts/frames.mjs library --strip Nightdesk` |
| Ember | `library-designs` | 225-299 | `node scripts/frames.mjs library --strip Ember` |
| Gallery | `library-designs` | 300-374 | `node scripts/frames.mjs library --strip Gallery` |
| Quiet | `library-designs` | 375-449 | `node scripts/frames.mjs library --strip Quiet` |
| Cream | `library-designs` | 450-524 | `node scripts/frames.mjs library --strip Cream` |
| Folio | `library-designs` | 525-599 | `node scripts/frames.mjs library --strip Folio` |
| Pixel | `library-designs` | 600-674 | `node scripts/frames.mjs library --strip Pixel` |
| Sketchbook | `library-designs` | 675-749 | `node scripts/frames.mjs library --strip Sketchbook` |
| Cobalt | `library-designs` | 750-824 | `node scripts/frames.mjs library --strip Cobalt` |
| Frost | `library-designs` | 825-899 | `node scripts/frames.mjs library --strip Frost` |
| Tray | `library-designs` | 900-974 | `node scripts/frames.mjs library --strip Tray` |
| Shout | `library-designs` | 975-1049 | `node scripts/frames.mjs library --strip Shout` |

<!-- /library:reel -->
