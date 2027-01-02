---
title: "素材库：文字"
---

# 素材库：文字

**用途**： 把文字变成事件：一句陈述落地、一行字到来、离开、原地变化或被标记、以文字承载图片。优先取用 `RiseLine`（干净的默认项）、`InkLine`（随旁白逐词说出的一行字）、`WeightLine`（有力的陈述）、`MarkPhrase`（标记一个短语）与 `CutAway`（把一行字拆开）。不在本册：盖满全帧的接场（[turns](/v2/library-turns)）、在产品里敲字的界面（[ui](/v2/library-ui) 里的 `PromptAnswer`、`ChatThread`）、字标与组合字标（[objects](/v2/library-objects)）。别处的近邻：`CaretFollow` 与 `CaretCam`（camera）相邻，`TrackedType` 与 `TrackOverlay`（fx）相邻，`DotWord` 与 `DotScreen`（fx）相邻，`PushApart` 与 `DotIris`（turn）相邻，`InlineChip` 与 `ChipBloom`（turn）及 `SlotSwap`（object）相邻，`PartStack` 与 `DealtStack`（object）相邻，`CornerLine` 与 `CornerHunt`（fx）相邻，`BlockOut` 与 `StampHop`（turn）相邻；何时用哪件见 [library.md](/v2/library#near-neighbours-across-categories)，按任务挑选见 [library.md](/v2/library#pick-by-job)。

一组成品动画，把文字变成事件：落得有分量的一行行字、带质感或处理手法的文字、俏皮的字母、敲进产品里的一句陈述，以及干净的退场。像其他东西一样从工具包导入（`import { WeightLine, BarStack, LightWord } from '../../kit';`）。样片带 `library-type` 播放每一件素材，名字标在画面角落；`frames.mjs library --category type` 会列出它们。

每件素材自己读画幅尺寸，并接受 `at`（它的首帧）、内容、尺寸（`size` 是 px 字号）、位置（`x`、`y`，即中心；默认画幅中心）、颜色、一个时序控制（`dur`、`gap`、`per`、`cps` 或 `speed`），有随机处再接受一个 `seed`。陈述句用 `fonts.inter`、句首大写，除非句子需要句号，否则不带句号；标点从不参与动画，也从不被标记。

绝不要：字母从宽字距开始再收紧合拢；一行字边上升边淡出地离开（用下面某个退场，或踩在节拍上的一次硬切）；敲出的一行字把剩余部分一次性落定；计数器带模糊或拖影；闪光或反色帧；大写等宽字体的标签；陈述句上方的一条眉题。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [WeightLine](#weightline#weightline) | enter, emphasis | 40 f | 词一次一两个带着分量落地：巨大、模糊而温暖，在整行重新居中的同时收落到字号 | 一句踩着节拍逐词说出的陈述；可选地把一个词压在一块色块上 |
| [BarStack](#barstack#barstack) | enter, exit | 25 f | 三行大字错峰滑入，一条实色条在一行背后擦入，那行字便在色条上读作反白，随后各行缓缓漂开 | 一句三行的短主张，其中一个词要强调 |
| [ScaleJump](#scalejump#scalejump) | enter, emphasis | 30 f | 一个词巨大、被画幅裁切，持续推近；硬切到中间尺寸，再切到行尺寸，行的其余部分逐词加入 | 尺寸即含义：一个词应当先于它的句子砸中 |
| [BlockOut](#blockout#blockout) | exit, join | 14 f | 一行字被一个等宽的实色块取代，色块长大盖满画幅，或向右干脆合拢 | 一次退场，同时是切进封面色镜头的一次转场 |
| [RiseLine](#riseline#riseline) | enter, exit | 20 f | 每个词从自己的基线遮罩后升起；一个词可原地滚动换成另一个；离开时遮罩合拢 | 一行字干净的默认进场；原地换词；干净的退场 |
| [MarkPhrase](#markphrase#markphrase) | emphasis | 14 f | 一片平的高亮在短语背后扫过（扫过之处文字转成它的墨色），或一条下划线在短语下方画出 | 已经在画面上的一行字，需要标记其中一个短语 |
| [BlurSweep](#blursweep#blursweep) | enter | 45 f | 一行字从左到右对焦，每个字母在一道柔软前缘里从重模糊变锐 | 一条讯息、一句引文、一行应当读起来像口说的话 |
| [RollType](#rolltype#rolltype) | enter, emphasis | 30 f | 一行字以不均匀的节奏原地敲出，随后末位数字像计数器一样整步滚动，带着一道短划落定 | 一个年份变成下一年、一个版本、一个计数 |
| [TrackedType](#trackedtype#trackedtype) | enter, idle | 40 f | 一个词弯在浅浅的波峰上，每个字母在转动的描边框里带着实时坐标，字母之间有带箭头的虚线环绕 | 叠在文字上的运动跟踪：技术感、分析感的声腔 |
| [LightWord](#lightword#lightword) | enter, emphasis | 60 f | 一面鼓起的彩灯墙拉远，中央的标签正在解码，随后彩灯逐列退去、变成白灯 | 一个年份、一个数字或一个短词，只一次，响亮 |
| [TileWord](#tileword#tileword) | enter, emphasis | 30 f | 一个巨字在倾斜平面上由描边格子组成的格阵中搭出来，随后硬切成平面，每格带一枚圆点 | 论证的转折，满幅呈现，一两个短词 |
| [DotWord](#dotword#dotword) | enter | 20 f | 一个点阵字逐字母敲出，圆点是柔和的方形 LED；故障帧把点行横向滑移 | 一个短词，数字化、信号般的声腔 |
| [DotDive](#dotdive#dotdive) | join, exit | 34 f | 一个素字母切成点阵，朝镜头长大，变成一片摄影机穿行的纵深点场 | 以一个字母作为进入下一个镜头的通道 |
| [HostType](#hosttype#hosttype) | build, enter | 60 f | 一句陈述敲进提示输入框，周围的产品每隔几帧以硬切变换 | 一句陈述同时就是产品在运转，横跨多个宿主 |
| [DropWord](#dropword#dropword) | enter, exit | 40 f | 粗壮的小写字母逐个坠落，压扁、弹跳，周围有小角色蹦出驻留；随后字母四散 | 一个俏皮的品牌词，自带角色 |
| [ArcToss](#arctoss#arctoss) | enter, exit | 20 f | 一个词被抛进来：字母沿弧线在一阵快波中落下，像一条缎带展开就位，随后轻轻回落 | 一个应当轻巧到场的词，一个标题 |
| [PushApart](#pushapart#pushapart) | exit, join | 28 f | 一行短句中的空隙被撑开，一枚圆点在其中长大，随后切到完整的物件，两半滑出 | 一行字让位于产品的图标、角色或设备 |
| [InkLine](#inkline#inkline) | enter, build | 45 f | 一行居中的字逐词搭建：每个词以一层淡色切入（灰色、色相路径、暖光），整行重新居中时上墨，动作大多落在词到场的那一帧 | 旁白行：随声音或节拍逐词说出的一句陈述 |
| [ScrambleType](#scrambletype#scrambletype) | enter, emphasis | 20 f | 错误字形每隔几帧变换，逐字母锁定成真正的词，可选地框在角括号里并滚动到下一个词 | 一个被计算、解码或选出的词：一个状态、一个标签、一个步骤名 |
| [FaceCycle](#facecycle#facecycle) | enter, emphasis | 30 f | 字幕的每个新词先以像素字体到场，切成粗斜体，再落进无衬线体；一个词可以翻回斜体 | 图片或产品旁一句俏皮创客声腔的字幕 |
| [CornerLine](#cornerline#cornerline) | enter, build | 40 f | 一行字逐词搭建，四个小角标随行变宽向外跳出；角标以成对短划到场，收拢成方块 | 一句加框的陈述：一句标语、一个定义、影片点题的那行字 |
| [CutAway](#cutaway#cutaway) | exit | 4 f | 一行驻留的字以剪切失去整词，从尾部（重新居中）或从开头（其余保持原位），每一两帧一步 | 把一行字拆开，好让下一个短语占住它的位置 |
| [GradientPass](#gradientpass#gradientpass) | enter, emphasis | 60 f | 一道被裁进字形的颜色渐变沿一行字走过：字母在琥珀色的柔和前缘出现，经过橙色到砖红，再在更慢的前缘之后落定为墨色 | 一句收尾的话或一个标题，说出口时应当像被照亮 |
| [TypeHead](#typehead#typehead) | enter | 30 f | 一行字逐字母敲出，最新的字母（或正在敲的词）是强调色、随后冷却成墨色，一道彩色头部随光标推进 | 正在敲出的查询、名字或标题，在产品外或产品内 |
| [CaretFollow](#caretfollow#caretfollow) | enter | 60 f | 光标闪烁两次后，一条提示以巨大字号敲出，放得下时保持居中；随后摄影机改为锁定光标，以短促拖影跳步跟随，行的开头离开画幅 | 一部影片点题的那条提示或那个问题，巨大地说出 |
| [InlineChip](#inlinechip#inlinechip) | emphasis | 30 f | 一枚圆角图片在句子里从一条细缝展开到自己的宽度，把词向两侧推开；图片每隔几帧切换，还能长大 | 一句点名值得一看之物的陈述：那些照片、那个产品、那些人 |
| [EchoStack](#echostack#echostack) | emphasis, exit | 40 f | 一个词重复成一叠完整而更暗的回声（上下各一行，两侧各滑出一份拷贝）；旁边蹦出标签；随后回声清散，完整的词以剪切逐步逼近，直到一个字母的碎片充满画幅 | 一个表示增长或数量的词，只说一次且响亮，引入下一个场景 |
| [TagSlap](#tagslap#tagslap) | emphasis | 40 f | 小而倾斜的标签牌一张接一张拍到一个大词上，每张在三帧内从中心展开 | 一件事物的多个属性（一间工作室做什么、一个产品干什么）贴在它身上 |
| [GatherLine](#gatherline#gatherline) | enter | 30 f | 一行字的词或字母散落画幅各处缓缓漂移，然后在单独一帧上、或以一次短促滑移聚成一行排定的字 | 一行字聚拢成形：整理、收集、把散乱的想法归一 |
| [LightStreak](#lightstreak#lightstreak) | enter, exit | 8 f | 一条字幕从一道水平光痕中诞生：细光痕线、词被横向拖出重影、随后变锐；又死回光痕里去 | 素材画面或暗场景上的一条字幕，应当有广播感或追忆感 |
| [ClipExit](#clipexit#clipexit) | exit, join | 8 f | 一件物件横穿一行驻留的字，字母在它的前缘处被裁掉，整行字消失在它背后 | 一行字把画幅交给产品：它的图标、一个窗口、一张故事将扎进的卡片 |
| [SplitWord](#splitword#splitword) | enter, emphasis | 12 f | 一个大词绕着一幅图片拆成两半：两半从图片背后滑出，内侧字母收进它的边缘之下，图片同时拖影并切换 | 主语是一幅图片的词：地点、人物、正在展示的作品 |
| [HingeWord](#hingeword#hingeword) | enter, emphasis | 10 f | 一个词从平躺在自己的基线上翻起，上升并加深为墨色；换词时它退回灰色、向后翻倒，下一个词翻起 | 图片或设备旁槽位里的一个词，变换两三次 |
| [StepWhip](#stepwhip#stepwhip) | enter | 30 f | 每个词在自己的槽位内切入，右移并被裁切，然后在 12 fps 的时钟上以逐半的步子向左跳，直到落定；没有词被画离自己的位置，整行从不重新居中，字距轻轻呼吸 | 一句分短语说出的短行的手作、步进声腔 |
| [PartStack](#partstack#partstack) | emphasis | 24 f | 一行驻留的字里两个词分开让出槽位，小图片一张接一张切入其中，松散地交叠成一簇 | 一行关于应当被看见的人、地或物的字：图片在句子内部到场 |
| [SlideOff](#slideoff#slideoff) | exit | 10 f | 一行驻留的字侧向滑出，越走越快、拖影越重，在运动中被剪切；两行字可以剪切开 | 退进一个以同样方式开始运动的镜头 |
| [EatSquares](#eatsquares#eatsquares) | exit, join | 18 f | 一个名字从左侧被吃掉，一帧一个字形，一列实心方块在其位置上长大，每颗从一粒微点开始，直到只剩方块 | 一个变成标识的名字，或一片方块组成的网格 |
| [OutlineFill](#outlinefill#outlinefill) | enter | 90 f | 一个标题先以细双重轮廓被写出来（画在字母外侧，绝不是字体的内部轮廓），再逐字形以手写速度推进，然后从左到右填色，每个字形从模糊中绽放、轮廓淡去 | 一个标题或一个名字，落定之前应当像被画出来 |
| [WordTicker](#wordticker#wordticker) | enter, build | 40 f | 每个新词从右侧滑入并把整行推向左边，最老的词掉落出列；偶尔有一块发光的方块在一个词上闪过 | 一句像滚动条目一样快速说出的句子，只保留末尾几个词 |
| [RandomFill](#randomfill#randomfill) | enter | 10 f | 一行短句按打乱的顺序逐字母出现，最新的字母带淡色 | 一个仿佛被计算出来的状态或标签 |
| [LetterRewrite](#letterrewrite#letterrewrite) | emphasis | 24 f | 一个词在原地被改写：它的字母从末尾逐个退场，然后新词的字母逐个升起，整行重新居中 | 一个词变成另一个词（一个状态、一个版本、一个名字） |
| [TokenBlocks](#tokenblocks#tokenblocks) | enter | 30 f | 代码以方块长出、再变成词：每个 token 先以自己宽度的着色方块出现，随后文字在其内切入，方块清散 | 产品正在写出的代码或查询 |
| [GiantTruck](#gianttruck#gianttruck) | enter, join | 30 f | 切到一条被画幅裁切的巨字，它已在运动：摄影机沿它横移，起初又快又拖影，在它的最后一个词上落定 | 切镜之后，一句主张在掠过中被读完，巨大 |

<!-- /library:pieces -->

## 落地的行

### WeightLine
词一次到来一两个，带着分量落地：第一个以两倍字号进场，带着模糊和诞生色，在 8 帧内收落到字号；随后加入的每个词以略大一点进场，变锐并冷却成整行的颜色，整行同时重新居中。可选地把一个词压在一块实色块上，色块在它背后擦入。用于一句应当读起来像踩着音乐节拍逐词说出的陈述。
```tsx
<WeightLine text="Every invoice sent tonight" times={[T.a, T.b, T.b, T.c]} size={130} color={INK} born={ACCENT}
  block={{ index: 3, color: INK, ink: '#fff', at: T.c + 16 }} />
```
- Props：`text`、`at`、`gap`（9）或 `times`（共享一帧的词一起落地）、`size`、`color`、`born`、`land`（2）、`blur`（18）、`dur`（8）、`recentre`（9）、`block` `{ index, color, ink, at, dur }`、`leaveAt`（从这一帧起消失）、`leave`（8：它之前的那段向上滚出；0 即硬切）、`x`、`y`、`font`、`weight`（600）。
- 数字：字号按衰减曲线收缩，8 帧内约 2.0、1.65、1.43、1.3、1.17、1.09、1.04、1.0；模糊在同一批帧内从 18 px 到 0；颜色在随后 10 帧内冷却；加入的词以 1.18x 起步、左缘钉住不动；色块 8 帧内从左擦入（expo out），扫过之处那个词立即转成色块的墨色；每次重新居中从静止滑行（临界阻尼，`recentre` 的三分之一处走完一半）；给 `leaveAt` 时，整行在它之前的 `leave` 帧里滚出其行框（默认 8，exponential in，不淡出；0 即硬切）。
- `useWeightLineBlock(props, index?, frame?)` 以与该行相同的 props 返回色块的方框（中心 `x`、`y`，`w`、`h`，`r` 为 0），转场可以从它长出来而不必抄它的数字：`const box = useWeightLineBlock(line); <GrowIris x={box.x} y={box.y} ... />`（色块高 `size * 1.14`，顶边在基线上方 `0.88 size`，两侧各留 `0.16 size` 内边距）。
- 注意事项：每个节拍至多两个词；一部影片里色块用在超过一个词上就失去意义。

### RiseLine
干净的遮罩上升：每个词从自己的基线遮罩后升进位置，不淡出、不倾斜，与前一词相隔 3 帧。`swap` 原地替换一个词（旧词滚出它的遮罩，新词在下一行的位置升起，整行重新居中），`leaveAt` 合拢遮罩：词沉回各自的基线之后，最后一个词先走。
```tsx
<RiseLine text="Made for designers" at={T.line} swap={{ at: T.swap, index: 2, word: 'founders' }} swapColor={ACCENT} leaveAt={T.out} size={130} />
```
- Props：`text`、`at`、`gap`（3）、`dur`（14）、`swap` `{ at, index, word }`、`swapColor`、`born`、`leaveAt`、`maxWidth`、`size`、`color`、`x`、`y`、`font`、`weight`（550）。
- `maxWidth`（px）把陈述换行成若干居中的行，行与行相隔一个行框，词按阅读顺序跨行升起：1080 宽画幅里的一句陈述用一次放置，而不是一行一个 RiseLine。`<RiseLine text="Your route, in photos" maxWidth={900} size={118} at={T.route} />`
- 数字：上升 14 f 走真指数（rate 3：软着陆）；换词滚动 12 f in-out，重新居中晚 2 f 起、12 f in-out，用 transform 定位；下沉 9 f exponential in，词与词相隔 1 f；`born` 在每个词升起时给它着色，并从其上升过半起在 10 f 内冷却到 `color`。
- 注意事项：遮罩就是行框（行高 1.25）：别让其他东西压进这一行自己的框，否则会被裁掉。

### MarkPhrase
已经在画面上的一行字被标记：一片平的高亮从左侧扫进短语背后，扫过之处文字立即转成它的墨色；一条圆头的下划线从左侧在短语下方画出。标记绝不盖住标点。
```tsx
<MarkPhrase text="Reviews take minutes, not days" at={T.line} size={110} marks={[
  { from: 2, to: 2, at: T.mark, kind: 'highlight', color: INK, ink: '#fff' },
  { from: 3, to: 4, at: T.under, kind: 'underline', color: ACCENT },
]} />
```
- Props：`text`、`at`（这一行是硬切入场的：在它前面放一条同字号、同字重的 `RiseLine` 做进场）、`marks` `[{ from, to, at, kind, color, ink, dur }]`、`size`、`color`、`x`、`y`、`font`、`weight`（550）。
- 数字：高亮 12 f in-out，两侧各留 0.09 em，高 1.12 em、上缘在基线上方 0.9 em；下划线 14 f in-out，粗 0.07 em，在基线下方 0.13 em。
- 注意事项：一行至多两个标记，一部影片至多在两句陈述里用颜色强调。

### BlurSweep
一行字从左到右对焦：一道几个字母宽的柔软前缘，每个字母在其中从重模糊变锐。安静，用于一条讯息、一句引文、一行应当读起来像口说的话。
```tsx
<BlurSweep text="See you at the studio at nine?" at={T.msg} speed={0.8} soft={7} size={96} />
```
- Props：`text`、`at`、`speed`（每帧字母数，0.8）、`soft`（7）、`blur`（14）、`size`、`color`、`x`、`y`、`font`、`weight`、`style`。
- 注意事项：一部影片一次；它天生慢（30 个字母的一行约需 45 帧）。

## 尺寸即含义

### ScaleJump
一个词巨大，横贯画幅左右、被下缘裁切，推近并上升 9 帧；硬切到同一个词的中间尺寸，停 2 帧；再切到行尺寸；然后行的其余部分逐词加入，每加一个词整行跳到新的中心。
```tsx
<ScaleJump text="Shipping every week" at={T.jump} times={[T.every, T.week]} size={150} />
```
- Props：`text`（第一个词砸成巨字）、`at`、`big`（3.9）、`mid`（1.7）、`hold`（9）、`midFor`（2）、`times`、`recentre`（9：从静止滑行；0：直接跳）、`idle`（true）、`size`、`color`、`x`、`y`、`font`、`weight`（600）。
- 数字：巨字按指数推近从 1 到 1.12，切镜时仍在动（半衰期 4 f），同时其中心从画幅中心下方自身尺寸的 0.38 升到 0.15；整行的第一个词是巨字的 0.26；整行从静止滑向每个新中心（`recentre`，默认 9 f；0：直接跳），成形的整行保留缓慢的驻留（`idle`，漂移 4 px，每秒推近 0.5 %）。
- 注意事项：巨字必须短（一个词至多约 9 个字母），否则读作噪点而不是词。

### GiantTruck
切到一条巨字，被画幅裁切且已在运动：摄影机沿它从右向左横移，起初又快又拖影，逐渐放慢，直到它的最后一个词落进画幅。
```tsx
<GiantTruck text="Plan any trip" at={T.claim} />
```
- Props：`text`、`at`、`start`（宽度的 0.15：切镜时整行的左缘）、`v0`（每帧宽度的 0.1）、`decay`（每帧 0.86）、`drift`（0.022）、`size`（高度的 62 %）、`color`、`leaveAt`、`y`、`font`、`weight`（600）。
- 数字：大写字高约是画幅的 45 %；10 f 内速度从每帧宽度的 10 % 降到约 2.5 %；拖影为速度的 0.12（px 计），至多宽度的 2 %。
- 注意事项：三到六个短词，一个想法；在最后一个词上驻留。

## 带质感的文字

### RollType
一行字原地敲出，逐字符、节奏不均匀，不带光标；随后末位数字像计数器一样滚动，一帧一个干脆的整步，上下邻位淡淡相随，在倒数第二位稍作停顿，再以一次硬切连同 2 帧的落定咬合到目标值，同时一个低调的短划在它之后出现。一个年份变成下一年（"Spring 2027"）、一个版本、一个计数。
```tsx
<RollType text="Spring 2027" from="3" at={T.year} size={160} />
```
- Props：`text`、`at`、`from`（滚动尾部的起始数字）、`per`（每敲出一个字符的帧数，1.6）、`rollDur`（最后那个放慢步骤的帧数，5）、`whole`（true：每帧都是整数字；false：旧的最后一步，会经过一个数字的分数位）、`size`、`color`、`ghosts`（0.42）、`caret`、`x`、`y`、`font`、`weight`、`seed`。
- 更长的 `from` 会滚动尾部相应个数的字符，各自独立、与前一字符相隔 2 f；等于目标的数字原地不动。只传变化的那些数字：从 "5:42" 变 "5:48"，`from="2"` 只滚动 8。
- `ghosts` 落在整行上下各 1.08 em 处：行与行叠得更近时（竖排版式、一个小部件），设 `ghosts={0}`。
- 数字：敲字间隔为 `per` 的 0.45 到 1.75，空格后 1.8x；滚动在最后一个敲出的字符后约 2 f 开始；邻位在上下各 1.08 em。
- 注意事项：绝不给数字加模糊，绝不驻留在一个数字滚到一半的帧上（`whole={false}` 只用于永不停歇的滚动）；超过 6 步的滚动读作老虎机。

### TrackedType
一个词弯在浅浅的波峰上，每个字母各在一个随它转动的细描边框里，框上方小字印着它的实时屏幕坐标，中心一枚圆点，字母之间有带箭头的虚线环绕：把运动跟踪的样子叠在文字上。`glitch` 帧把字母切片，各一帧。
```tsx
<TrackedType text="Signal" at={T.word} size={400} glitch={[T.word + 44, T.word + 46]} />
```
- Props：`text`、`at`、`size`、`color`、`box`、`dot`、`path`、`bend`（两端 -130 px）、`dur`（40，弯从 1.3x 松开）、`labels`、`paths`（5）、`glitch`、`x`、`y`、`font`、`weight`、`seed`。
- 数字：每帧出现一个框；环绕虚线 8 f 内画出、彼此相隔 1 f，虚线每帧爬行 2.2 px。
- 注意事项：坐标是质感，不是文案：保持小，绝不在里面放讯息。

### TileWord
一个巨字从格阵中自己搭出来：描边格子（叉、环、斜线）在一片倾斜、起伏的平面上扫入，填实成一个方块状的词；它先倾斜驻留，随后一次硬切显出它的平面与完整，每格中心一枚圆点，缓缓爬行。论证的转折，满幅呈现。
```tsx
<TileWord text="Next" at={T.turn} size={720} cell={28} />
```
- Props：`text`、`at`、`size`、`cell`（24）、`color`、`ink`（圆点与网格：取底面色）、`dur`（14）、`hold`（6）、`leaveAt`（瓦片在 6 f 内溶解）、`x`、`y`、`font`、`weight`（700）、`seed`。
- 数字：平面从 rotateX 58、rotateY -38、rotateZ 26、2.3x 走到 24、-16、9、1.32x（expo out，14 f）；格子在前三分之一内以轮廓出现、从左到右填实；平面的词在 60 f 内爬行 3 %。
- 注意事项：一两个短词；给它整个画幅和一个暗底面。

### DotWord
一个点阵字逐字母敲入（每个字母的圆点在两帧内散点式蹦出），圆点是柔和的方形 LED。`glitch` 帧把一条条点行横向滑移一帧。
```tsx
<DotWord text="slow" at={T.word} size={460} cell={22} glitch={[T.word + 39]} />
```
- Props：`text`、`at`、`per`（3，不均匀）、`size`、`cell`（22）、`color`、`glitch`、`shape`（`square` 或 `round`）、`x`、`y`、`font`（geist）、`weight`、`seed`。
- 注意事项：故障帧是调味料：一个镜头至多两帧，绝不每个词都加。

### LightWord
一面饱和色彩的圆形灯墙，像透过镜头看的屏幕一样鼓起，按一拍二闪烁；摄影机从大块方形像素拉远到一片小圆点，同时中央一块深色底板上，标签穿过杂乱字形逐个试探，从左到右找到自己的字符。随后彩灯逐列退去，标签以白灯在黑底上重画。
```tsx
<LightWord text="2030" at={T.year} resolveAt={T.year + 40} size={260} />
```
- Props：`text`、`at`、`resolveAt`（at + 36）、`decode`（24）、`size`、`pitch`（34）、`hues`（默认不含紫与绿）、`ground`、`bulge`（0.22）、`x`、`y`、`font`、`weight`、`seed`。
- 数字：3.2 倍 pitch 的大像素驻留 4 f，随后 14 f 内拉远（in-out）；字形驻留两帧；坠落为重力、按列最多错开 4 f，约 7 f 内落空。
- 注意事项：它充满画幅而且响亮：一个年份、一个数字或一个短词，只用一次。

### DotDive
一个字母成为入口：一个小小的素字母驻留 3 帧，切成同一个字母的点阵，朝镜头长大、向后倾倒，变成一片摄影机穿行的纵深点场。在它的最后一帧切到下一个镜头。
```tsx
<DotDive char="o" at={T.dive} dur={34} size={460} />
```
- Props：`char`、`at`、`dur`（34）、`size`、`cell`（18）、`color`、`dim`、`x`、`y`、`font`、`weight`、`seed`。
- 注意事项：下一个镜头必须在它的最后一帧（`at + dur`）开始；驻留更久就是一片空荡的星野。

## 俏皮的字母

### DropWord
一个粗壮的小写词，字母从不同方向逐个坠落（旋转着，被自己的速度拖糊），带着压扁与弹跳落地、微微歪着落定，同时小角色在字母上与四周蹦出并保持鲜活（上下浮动、眨眼、看着那个词）。从 `leaveAt` 起字母散架，各自朝自己的方向飞出画幅，角色留在原地。`leave="push"`：第一个角色沿基线跑过去，把字母撞开。
```tsx
<DropWord text="blip" at={T.mark} size={600} leaveAt={T.out} />
```
- Props：`text`、`at`、`gap`（6）、`size`、`color`、`actors`（`[{ node, color, shape, size }]`，默认三个）、`leaveAt`、`leave`（`scatter` 或 `push`）、`x`、`y`、`font`、`weight`（800）、`seed`。
- 数字：坠落 6 f（二次曲线），压扁到 0.84 / 1.1 并在 3 f 内衰减，弹跳为字号的 7 %；角色在字母落地时蹦出（spring）；四散在 16 f 内加速，起点最多错开 4 f。
- 注意事项：角色是产品的（传自己的 `node`）；绝不给没有吉祥物的品牌发明一个。

### ArcToss
一个词被抛进来：它的字母在从左到右的一阵快波中到场，各自从上方沿弧线落下，略带转动、略小、被速度拖糊，落地带一点小过冲，于是有几帧这个词读作一条展开就位的缎带；随后轻轻回落一点。
```tsx
<ArcToss text="Schedule" at={T.title} size={230} />
```
- Props：`text`、`at`、`lag`（字母间相隔 1.2 f）、`dur`（9）、`size`、`color`、`x`、`y`、`font`、`weight`（600）、`leaveAt`（字母向上向右飞出，10 f 内加速）。
- 注意事项：一个词；长行上的波浪读起来太慢。

### BarStack
三行大字紧凑堆叠并向右错开：第一行从左滑入，其余从右滑入，一条实色条在一行背后从右擦入、继续跑过左缘，那行字便在色条上读作反白。随后各行以缓慢的交叉视差漂开。`leaveAt` 让整块快速向上离场。
```tsx
<BarStack lines={['plan', 'your', 'launch']} at={T.stack} size={270} leaveAt={T.out} />
```
- Props：`lines`、`bar`（1）、`at`、`size`（230）、`color`、`barColor`、`barInk`、`offsets`（em）、`drift`（每帧 px）、`dur`（9）、`leaveAt`、`x`、`y`、`font`、`weight`（700）。
- 数字：各行 9 f 内落定（expo out），色条前缘走 16 f；起初每帧漂移 12、-10.5、-12 px，一秒内放慢；退场 10 f，加速。
- 注意事项：一行一两个词；色条向两侧出血，因此它的那一行上不能放任何别的东西。

## 产品里的文字

### HostType
一句陈述以平稳可信的节奏敲进产品的提示输入框，周围的产品每隔 4-6 帧以硬切变换：输入框停在屏幕上的同一位置，文字跨过每一次切换继续敲。每个宿主都是一整个页面（产品名、一个标题、带模式与发送按钮的输入框、芯片或侧栏）铺在平坦底面上，各按自己的幅度推近。
```tsx
<HostType text="Anyone can build a shop tonight" at={T.type} hosts={myHosts} />
```
- Props：`text`、`at`、`cps`（每帧字符数，0.62）、`every`（5）、`hosts`（`[{ ground, card, ink, muted, line, accent, accentInk, app, glyph, title, sub, radius, chips, mode, zoom, side }]`）、`w`（1240）、`size`（54）、`x`、`y`、`font`、`seed`。
- 数字：每 1/cps 帧一个字符，带 0.8-1.2 的不均匀度，空格后 1.5x；每个宿主以文字首字母为轴每帧推近 0.4 %，因此敲出的词从不动。
- 注意事项：默认宿主是虚构产品；真实产品要用它们真实的页面与标识（`<Brand>`），绝不用真品的相似品。

## 退场

### PushApart
一次由到来之物完成的退场：一行短句两半之间的空隙被撬开，一枚圆点在其中长大、摄影机缓缓推近，随后切进去：物件完整地立在中间并轻轻落定，两半被推到画幅边缘、失焦、滑出。
```tsx
<PushApart left="Meet" right="Pico" from={T.line} at={T.push} objSize={420} size={130} node={<AppIcon size={420} ... />} />
```
- Props：`left`、`right`、`from`（这一行硬切入场）、`at`（撑开开始）、`node`（以 `objSize` 绘制）、`objSize`（420）、`dur`（16）、`size`、`color`、`x`、`y`、`font`、`weight`。
- 数字：第一阶段 16 f：摄影机 1 到 1.3x，圆点为物件的 1.5 % 到 16 %（对数空间）；切镜时摄影机 1.75x，每半各约 40 % 露在边缘，模糊 9 px，12 f 内滑出。
- 注意事项：物件必须配得上整个画幅（产品的图标、它的角色、它的设备）；一个泛用形状浪费了这个动作。

### BlockOut
一次退场，同时是一次转场：在 `at`，整行被一个自身宽度的实色块取代，仿佛词被选中；两帧之后色块长大盖满整个画幅（下一个镜头从它的颜色开始），或向右干脆合拢。
```tsx
<BlockOut text="Done in seconds" from={T.line} at={T.out} block={INK} cover={NIGHT} size={130} />
```
- Props：`text`、`from`、`at`、`mode`（`cover` 或 `collapse`）、`block`、`cover`、`dur`（cover 12，collapse 7）、`size`、`color`、`x`、`y`、`font`、`weight`。
- 数字：色块宽为整行的墨色宽度加两侧各 0.06 em，高 0.86 em、从大写字线起算；盖满按对数空间（in-out，12 f）从色块的方框长到画幅。
- 注意事项：下一个镜头必须正好从盖满的颜色开始，否则转场读作一次变色跳变。

合拢的遮罩是 `RiseLine` 的 `leaveAt`；踩在节拍上的硬切是 `WeightLine` 的 `leaveAt`（或一个 Sequence 的结尾）。

### CutAway
一行驻留的字被剪切拆开：从 `at` 起，从尾部失去整词、一帧两个、其余每步重新居中；或从开头失去、每两帧一个、其余留在原地。然后下一个短语独自切入。
```tsx
<CutAway text="Your files sit in six different apps" at={T.out} />
<CutAway text="Get data from anywhere" at={T.out} from="start" per={2} />
```
- Props：`text`、`at`、`per`（1）、`step`（从尾部 2，从开头 1）、`from`（`end`、`start`）、`size`、`color`、`x`、`y`、`font`、`weight`。
- 数字：五个词的一行从尾部 3 帧内走空；从开头每 2-3 帧失去一个词，其余纹丝不动。
- 注意事项：硬切仍是默认退场；只有当拆开本身就是重点时才用它。

### SlideOff
一行驻留的字高速侧向离开：先爬行，随后加速（每帧步长是上一帧的 1.3 倍）、越走拖影越重，切镜落在运动之中。两行字可以剪切开，第一行向左、第二行向右。
```tsx
<SlideOff lines={['Plan less', 'ship more']} at={T.out} dur={14} dir="shear" size={150} />
```
- Props：`lines`（一或两行）、`at`、`dur`（14）、`dir`（`left`、`right`、`shear`）、`leaveAt`（默认 `at + dur`）、`size`、`color`、`x`、`y`、`font`、`weight`（600）。
- 数字：14 f 内走过宽度的 45 %；拖影为速度的 0.15（px 计），最后几帧至多 0.35 em。
- 注意事项：高速退场只属于下一个镜头同向开始运动的地方；放在静止镜头之前会绊一下。

### EatSquares
一个名字从左侧被吃掉，一帧一个字形，一列实心方块在其位置上长大，每颗从一粒微点到全尺寸，直到只剩方块：这个词变成一个标识，或一片网格的开头。
```tsx
<EatSquares text="Gridwork Studio" at={T.eat} size={96} color={ACCENT} />
```
- Props：`text`、`at`、`per`（1）、`count`（4）、`size`、`color`、`square`、`leaveAt`、`x`、`y`、`font`、`weight`。
- 数字：方块在吞噬前缘经过它的位置时开始，4 f 内长到 22、50、80、100 %；方块 0.62 em、相隔 0.45 em，整列居中在词原来的位置。
- 注意事项：方块必须通向某处（一个标识、一片结果网格）。

### ClipExit
一件物件横穿一行驻留的字，字母在它的前缘处被裁掉：这行字退到影片下一个要展示之物的背后。侧向时，物件与整行相向而行（整行滑进图标，图标同时移过它）；从下方时，一个窗口升过标题，在其上缘裁掉它。
```tsx
<ClipExit text="Your team in one view" at={T.out} w={150} h={150} node={<AppIcon size={150} ... />} />
```
- Props：`text`、`at`、`dur`（侧向每词 2 帧，从下方 6）、`from`（`left`、`right`、`below`）、`node`、`w`、`h`、`meet`（0.5）、`rest`（从下方：物件停下的位置）、`objectAt`、`size`、`color`、`x`、`y`、`font`、`weight`、`idle`（true）。
- 数字：侧向是从静止起步的临界阻尼推进，在最后一帧落定（30 % 时间处走完一半）；物件起跑时距整行第一个字母四分之一 em（用 `objectAt` 让它从一开始就出现）；从下方 6 f ease-in；随后物件保留缓慢的驻留（`idle`）。
- 注意事项：物件必须是影片下一个要展示的东西；一个普通形状横穿整行读作一次擦除。

## 旁白行与字幕

### InkLine
旁白行：词一个一个加入一行居中的字，各自以一层淡色切入、随后化为墨色，整行重新居中，动作大多落在词到场的那一帧。淡色可以是灰色（默认）、一个强调色、一条每帧走一步的色相路径（`HUE_PATH`：sand、cyan、sky、blue、deep blue；可传任意路径，避开紫与绿），或 `'heat'`：这个词印在一道从右侧扫入的暖光里。新词带着其空间的 40 % 落地并张开（`space="open"`），或以全宽落地再收拢（`"close"`）。
```tsx
<InkLine text="Your plans live in one place" times={[T.a, T.b, T.c, T.d, T.e]} size={104} color={INK} />
<InkLine text="What if your week planned itself" at={T.q} gap={7} tint={HUE_PATH} />
<InkLine text="Notes that write themselves" at={T.n} tint="heat" space="close" />
```
- Props：`text`、`at`、`gap`（9）或 `times`、`size`（110）、`color`、`accents`（`{ index: colour }`）、`tint`、`settle`（4）、`inkOn`（`age`、`next`）、`enter`（`cut`、`smear`、`blur`、`rise`）、`space`、`lead`（0）、`tau`（2）、`anticipate`（0）、`fit`（0：较长的一行被排到的宽度份额，以它的第一个词为准；绝不逐词跳字号）、`leaveAt`、`x`、`y`、`font`、`weight`（500）、`tracking`。`inkLineLayout` 给出各词的位置，供任何给这一行加框的东西使用。
- 数字：重新居中从静止滑行，临界阻尼、时间常数 2 f（到场帧 9 %，第 3 帧过半，第 10 帧落定，一条长尾）；`lead` 把一份动作放在到场帧（0.3 以上读作跳变）；灰到墨 4 f；色相路径 9 步、每帧一步；暖光扫入 6 f、sine in-out。要让整行在词到来之前先滑一点，用 `anticipate={2} tau={3.5}`；要让一个词从右侧挤进来，用 `enter="smear"`。
- 注意事项：每 6-12 帧一个词；快过 4 帧淡色就来不及显现。整行可能超出画幅时传 `fit`。

### CornerLine
被四个小角标框住的 InkLine，角标随每个词落地与整行一起向外跳出。头几帧每个角标是一对闪光色的成对短划，收成一条短杠，再落定为一个小方块（或 L 形括角）。
```tsx
<CornerLine text="Plans that keep themselves" at={T.tag} gap={9} size={92} flash={ACCENT} />
```
- Props：`text`、`at`、`gap`（8）或 `times`、`size`（84）、`color`、`tint`（一种深玫瑰色，18 f 内落定）、`settle`、`mark`（`square`、`bracket`）、`markColor`、`flash`、`lead`（0.65）、`space`（`still`）、`anticipate`（1）、`leaveAt`、`x`、`y`、`font`、`weight`。
- 数字：角标在墨色两侧各 0.35 em、上下各 0.25 em；成对短划 2 f（1080 p 下两条 10 x 3 px 的短杠排成一行、相隔 4 px），单杠 2 f，然后一个 7 px 方块（1080 p 下）；空隙在词之前一帧张开，65 % 的动作落在词的那一帧。
- 注意事项：一次只给一行加框的结构；绝不给影片的每一行都加框。

### FaceCycle
一条试穿各种字体的字幕：每个新词先以强调色的像素字体到场，切成强调色的粗斜体无衬线，再落进无衬线与墨色。`flip` 稍后把一个词翻回斜体（用整行的字重，因此绝不挤到邻居），取成行的强调色（`serif` 把中间那款字体换成斜体衬线，只用于声音本就是衬线的品牌）。
```tsx
<FaceCycle text="Every draft finds its reader" at={T.cap} gap={4} size={72} accent={ACCENT} flip={{ index: 1, at: T.cap + 40 }} />
```
- Props：`text`、`at`、`gap`（4）或 `times`、`size`（64）、`color`、`accent`、`holds`（`[2, 4]`：像素字体与斜体各停的帧数）、`align`（`center`、`left`）、`flip` `{ index, at }`、`serif`、`leaveAt`、`x`、`y`、`font`、`weight`、`glide`（4）、`idle`（true）。
- 数字：每 3-4 f 一个词；像素 2 f（无衬线取更重的字重、栅格化成 0.085 em 的格子），粗斜体 4 f（字重 650），然后无衬线；全部用硬切。居中的行滑向新的中心（`glide`，半衰期 4 f；0：用硬切）；成形的整行保留缓慢的驻留（`idle`）。
- 注意事项：用于小号与中号字号的字幕手法；字体靠硬切更换、绝不混合，斜体只作为路过状态出现（整行的声音仍是无衬线）。

### TypeHead
带彩色头部的敲字：整行按工具包可信的节奏敲出，每个新字母以强调色落地，几帧后冷却成墨色（`by="letter"`）；或正在敲的词保持强调色直到敲完（`by="word"`）。
```tsx
<TypeHead text="Find the slides from Tuesday" at={T.q} size={84} accent={ACCENT} caret />
```
- Props：`text`、`at`、`cps`（25）、`typed`（显示为已敲出的字符）、`by`、`accent`、`hold`、`settle`、`caret`、`align`、`size`、`color`、`leaveAt`、`x`、`y`、`font`、`weight`、`seed`。
- 数字：约每 1.2 f 一个字母；首帧为强调色的 40 %，随后保持强调色 4 f，再 3 f 内冷却；按词时：词结束后 6 f 开始冷却，历时 4 f。
- 注意事项：绝不一口气连敲；时间紧时把一个前缀显示为已敲出（`typed`）。

### CaretFollow
巨大地说出的提示框：光标在中心闪烁两次，随后整行以巨大字号敲出，居中并从中线长出；一旦宽到与画幅相当，摄影机改为锁定光标，随它以短促拖影跳步，行的开头离开画幅。
```tsx
<CaretFollow text="Plan a dinner for twelve on Friday" at={T.prompt} accentFrom={5} accent={ACCENT} />
```
- Props：`text`、`at`、`cps`（11）、`blinks`（2）、`fill`（0.95）、`edge`（0.6）、`follow`（0.6）、`accentFrom`、`accent`、`size`（高度的 52 %）、`color`、`caretColor`、`leaveAt`、`y`、`font`、`weight`（350）、`seed`、`glide`（2）。
- 数字：闪烁亮 10 f、灭 6 f；光标为画幅高度的一半（大写字高 38 %）；每 2-4 f 一个字母；居中直到宽度的 95 %，之后光标固定在 60 %，摄影机每帧收掉与它差距的 60 %（2 f 内约宽度的 0.15），拖影为其速度的 6 %（px 计）；居中期间整行滑向每个字母的中心（`glide`，半衰期 2 f；0：每敲一个字母重排一次）。
- 注意事项：一部影片一次；提示控制在约 40 个字符以内。

### LightStreak
一条从水平光痕中诞生的字幕：细光痕线有词那么宽，词在其中，先横向拖出重影、随后变锐；退场以同样的方式死回去（左侧一缕残影、一条拖影带、光痕、消失）。像电子管落定那样分级步进。
```tsx
<LightStreak text="Everyone has a story" at={T.cap} leaveAt={T.capOut} size={76} />
```
- Props：`text`、`at`、`leaveAt`、`size`（64）、`color`、`glow`、`x`、`y`、`font`、`weight`。
- 数字：进场 7 f（暗光痕 3 f、亮光痕 1 f、词拖影带重影 3 f），出场在 2 f 残影之后反向走 8 f；光痕是三条线，粗 0.025 em、相隔 0.06 em，拖影 0.3 em、向两端淡出；词的拖影 0.18 em。
- 注意事项：用在暗底面与素材画面上；纸面底上光痕读作一道污渍。

### StepWhip
一种步进式的、手作感的进场：每个词在自己的槽位内切入，字母右移并在槽位边缘被裁切，然后在 12 fps 的时钟上以逐半的步子向左跳，直到落定；没有词被画离自己的位置（因此整行从不先散开字距再收拢），整行从不重新居中，驻留时字距轻轻呼吸。
```tsx
<StepWhip text="Your inbox is a little full" times={[T.a, T.a + 2, T.a + 4, T.b, T.b + 2, T.b + 4]} still={T.b + 30} />
```
- Props：`text`、`at`、`gap`（2）或 `times`、`breathe`、`still`、`size`（80）、`color`、`leaveAt`、`x`、`y`、`font`、`weight`、`seed`。
- 数字：偏移为词自身宽度的 0.72、0.38、0.19、0.09、0.05、0.02、0，各停 2 或 3 f，只有第二步带 0.08 em 的侧向拖影；驻留期间字距每 2 f 至多移动 0.08 em。
- 注意事项：一行短词；绝不用在安静的品牌上。

### WordTicker
一句像滚动条目一样说出的句子：每个新词从右侧进来、滑进位置，把前面的词推向左边；词一多过几个，最老的就用剪切掉出。偶尔有一块发光的方块在某个词上闪 2 帧，仿佛它被选中。
```tsx
<WordTicker text="Sorting every note by hand" times={[T.a, T.b, T.c, T.d, T.e]} keep={3} flashes={[{ at: T.d + 4, index: 3 }]} />
```
- Props：`text`、`at`、`gap`（8）或 `times`、`keep`（3）、`flashes`（`[{ at, index }]`）、`flash`（颜色）、`size`（120）、`color`、`leaveAt`、`x`、`y`、`font`、`weight`。
- 数字：词从右侧 0.45 个宽度处按指数到场（半衰期 1 f：头 2 f 走 75 %，第 5 f 走 97 %，尾巴穿过节拍）；整行沿同一条曲线重新居中，每次到场加上自己的份额，下一个词落地时没有任何东西猛跳；一次闪光 2 f，辉光 0.12 em。
- 注意事项：踩着节拍的短词；一行里闪光至多两次。

### TokenBlocks
代码（或结构化的一行）以方块长出、再变成词：每个 token 先以其颜色 35 % 的方块出现、宽度与 token 一致，随后文字在其内切入，方块清散。
```tsx
<TokenBlocks lines={[[{ text: 'const', color: KEYWORD }, { text: ' ' }, { text: 'route', color: NAME }]]} at={T.code} size={48} />
```
- Props：`lines`（`{ text, color }` token 的若干行；空格也是 token）、`at`、`rate`（每帧 1.5 个 token）、`size`（44）、`color`、`lineHeight`（1.6）、`x`、`y`（左上角）、`font`（等宽字体）、`weight`、`seed`。
- 数字：方块在其文字之前停 3-6 f，再过 2-4 f 清散（由 seed 决定）；方块圆角 0.08 em。
- 注意事项：代码、查询或结构化的行；放在散文里方块读作涂黑遮盖。

## 带处理手法的文字

### OutlineFill
一个先画出来、再落定的标题：它的字形以细双重轮廓逐个自己写出来，节奏是不均匀的手写速度；然后从左到右填色，每个字形从一团模糊中绽放，同时它的轮廓淡去。
```tsx
<OutlineFill text="Field notes" at={T.title} size={240} color={ACCENT} ground={PAPER} />
```
- Props：`text`、`at`、`fillAt`（默认最后一个字形画完后 12 f）、`gapMin`（3）、`gapMax`（9）、`fillEvery`（2）、`size`（220）、`color`（填色）、`line`（轮廓）、`ground`（必须是它背后那片平坦底面）、`leaveAt`、`x`、`y`、`font`、`weight`（700）、`seed`。`drawTimes` 给出每个字形起笔的帧。
- 数字：每个字形的轮廓 4 f 内从脚底向上画出；两条线约 0.018 em 粗、相隔 0.022 em，都在字母外侧（描边画在一片底面色的填充之下，因此可变字体相互重叠的内部轮廓永不显露、相触的字形共用一条轮廓）；填色每 2 f 一个字形，每个从 0.06 em 的模糊起、5 f 完成，轮廓在同批帧内淡去。
- 注意事项：一部影片一次，用于重字重的标题或名字；十个字母的词要 2-3 s 才画完。

### RandomFill
一行仿佛被计算出来的短句：它的字母按打乱的顺序在整个长度上出现，每帧两三个，最新的几个带 2 帧淡色。
```tsx
<RandomFill text="Syncing your calendars" at={T.status} size={70} />
```
- Props：`text`、`at`、`rate`（每帧 2.5 个字母）、`hold`（2）、`tint`、`size`（64）、`color`、`leaveAt`、`x`、`y`、`font`、`weight`、`seed`。
- 数字：20 个字母的状态约 8 f 内完整；没有一个字母移动。
- 注意事项：至多约 30 个字母；更长的行先读作噪点、后读作词。

### LetterRewrite
一个词在原地被改写成下一个词：它的字母从末尾退场、每 2 帧一个，然后新词的字母从基线正下方逐个升起，每升一个字母整行重新居中。
```tsx
<LetterRewrite from="Draft" to="Final" at={T.swap} size={150} />
```
- Props：`from`、`to`、`at`、`out`（2）、`per`（2.5）、`keep`（共同开头保留的字母）、`size`（120）、`color`、`toColor`、`leaveAt`、`x`、`y`、`font`、`weight`。
- 数字：每个新字母 4 f 内升起 0.12 em（ease-out）；整行以硬切重新居中。
- 注意事项：用于换词本身是重点的短词；不适合句子。

### ScrambleType
一次解码：错误字形每隔几帧变换，逐个锁定成真正的字母，其中一两个错误字形用强调色，乱码期间背后有一层柔光。给 `brackets` 时两枚角括号给它加框并随词缩放；`swaps` 在括号内把它滚到下一个词（旧词向上离场，新词从下方升起，都带竖向模糊）；`closeAt` 收短括号的竖脚并压暗这个词。
```tsx
<ScrambleType text="Draft" at={T.step} brackets swaps={[{ at: T.s2, text: 'Review', size: 132 }]} closeAt={T.end} />
<ScrambleType text="Routing" at={T.label} step={1} per={1} lockAfter={2} order="left" glow={false} size={40} />
```
- Props：`text`、`at`、`step`（3）、`lockAfter`（8）、`per`（3）、`order`（`random`、`left`）、`grow`（从左侧把字符串搭起来，每 n 帧一个字形）、`size`（90）、`color`、`accent`、`glow`、`brackets`、`bracketColor`、`swaps`（至多三个，`{ at, text, size }`）、`closeAt`、`leaveAt`、`x`、`y`、`font`、`weight`、`seed`。`scrambleAt` 给出某一帧上的字符串。
- 数字：字形每 3 f 一变；头两个字母 8 f 后锁定，之后每 3 f 锁一个；滚动 7 f，头 3 f 走 70 %；括号竖脚 0.5 em，大写字带四周留 0.42 em；收拢 6 f 内收到 25 %。
- 注意事项：短词与标签（至多约 12 个字母）；一长行噪点读作故障。

### GradientPass
一道被裁进字形的颜色渐变沿一行字走过：字母在第一种颜色的柔和前缘出现，跑过各种颜色，然后第二道更慢的前缘把它们转为墨色。给 `from` 时整行已经在那里，两道前缘给它重新上色（一个彩色标题被扫成白色）。
```tsx
<GradientPass text="Keep every idea without losing the thread" at={T.close} size={78} />
```
- Props：`text`、`at`、`speed`（每帧 1.4 个字母）、`inkAfter`（18；-1 保留彩色）、`inkSpeed`（0.8）、`stops`（`PASS_STOPS`：amber、orange、ember、brick）、`soft`（3 个字母）、`slide`（0.4 em）、`from`、`size`（96）、`color`、`leaveAt`、`x`、`y`、`font`、`weight`。
- 数字：40 个字母的一行约 28 f 内显现、约 70 f 内上墨；上墨前缘在结尾缓出。
- 注意事项：一部影片一次，用在收尾句或标题上；它需要安静的底面才读得清；色标保持饱和（粉彩的粉到蓝水洗读起来廉价）。

### TagSlap
小而倾斜的标签牌一张接一张拍到一个大词上，每张在三帧内从中心展开，文字被展开中的边缘裁切。
```tsx
<TagSlap tags={[{ text: 'Launch films', at: T.a, x: 0.34, y: 0.44 }, { text: 'Product demos', at: T.b, x: 0.6, y: 0.58, rot: 2 }]} />
```
- Props：`tags`（`[{ text, at, x, y, rot }]`，位置为画幅的份额）、`color`、`ink`、`size`（高度的 0.075）、`arrow`、`leaveAt`、`font`、`weight`。
- 数字：头三帧分别为宽度的 40 %、75 %、100 %，无缓动；倾斜 -3 到 3 度；每 15-20 f 一张。
- 注意事项：两或三张，每张都是它所贴之物的一个真实属性；句首大写，绝不用大写等宽。

### EchoStack
一个词被重复成一叠回声：上下各一整行拷贝、两侧各有一份完整拷贝从它背后滑出，每层回声都比词更暗，于是这叠回声读作纵深、绝不读作套印的碎片；小标签在上排与下排旁边蹦出；随后回声清散，那个词始终保持完整，以剪切一步步逼近，直到一个字母的碎片充满画幅（进入下一个场景的通道）。
```tsx
<EchoStack text="Growing" at={T.grow} labels={['team of four', 'first hundred users']} zoomAt={T.grow + 33} ground={DARK} />
```
- Props：`text`、`at`、`labels`、`labelsAt`、`zoomAt`、`size`（150）、`color`、`ground`（必须是真实底面）、`leaveAt`、`x`、`y`、`font`、`weight`（600）。
- 数字：上下排相距 1.0 em（整词，绝不被切穿）；两侧拷贝在词外 0.3 em 处、3 f 内滑出；上下各 ±2 排再晚 4 f；色调：词全亮，两侧与近排 40 %，远排 18 %；标签每 3 f 成对出现，高为画幅的 2.4 %；推近 1.7x，3 f 后再 2.7x（每步都停在画幅宽的 90 % 以内，词绝不被裁切），随后 5 f 起一个 14x 的碎片。
- 注意事项：平坦底面上一个重字重无衬线的短词；短标签至多六个。

## 文字与图片

### InlineChip
一枚圆角图片在句子里两个词之间展开，从一条细缝到自己的宽度，把词向两侧推开而整行保持居中；它的图片每隔几帧更换，之后还能长大，由图片接管。
```tsx
<InlineChip text="We map the coast from above every morning" after={3} at={T.chip} pictures={['img/a.jpg', 'img/b.jpg']} every={12} />
```
- Props：`text`、`after`（芯片之前的那个词）、`at`、`open`（4）、`w`（1.4 em）、`h`（0.8 em）、`pictures`（`public/` 下的文件或节点）、`every`（11）或 `times`、`grow` `{ at, dur, w, h }`、`words`（每词一帧）、`size`、`color`、`chip`、`leaveAt`、`x`、`y`、`font`、`weight`。
- 数字：从 0.08 em 起 4 f 内 ease-out 展开；圆角为其高度的 22 %；换图用硬切。要让图片能读出内容，把它设到约 2 x 1 em（样片带里：`w={2.1} h={1.0}`，长到 3.4 x 1.7 em）；默认是一枚小的行内标记。
- 注意事项：芯片展示句子点名的东西，绝不是装饰；一行一枚芯片。

### PartStack
一行驻留的字里两个词分开让出一个槽位，小图片一张接一张切入其中，松散地交叠成一簇：这行字所说的人、地点或事物在句子内部到场。
```tsx
<PartStack text="Every coast matters" after={0} at={T.part} pictures={['img/a.jpg', 'img/b.jpg', 'img/c.jpg']} />
```
- Props：`text`、`after`（槽位之前的那个词）、`at`、`pictures`（`public/` 下的文件或节点）、`every`（2.5）、`gap`（2.6 em）、`size`（90）、`color`、`edge`、`leaveAt`、`x`、`y`、`font`（无衬线字体）、`weight`（500）、`seed`。
- 数字：两个词 9 f 内分开 2.6 em（expo out），左边的词承担其中 45 %；第一张图片 2 f 后到、之后每 2-3 f 一张；瓦片 1 x 1.15 em、带浅色边缘，上下越过词身，整簇居中在槽位里、与每个词留出 0.15 em；装满之后槽位在 10 f 内收窄 0.2 em。
- 注意事项：四到七张主体的真实图片；绝不用图标或灰色空图。

### SplitWord
一个大词绕着一幅图片拆成两半：两半在图片两侧切入，左边先到，内侧字母收进图片边缘之下，图片同时竖向拖影并切换到下一张（`slide`：改为两半从图片背后滑出）。
```tsx
<SplitWord text="Mapping" split={3} at={T.word} pictures={['img/a.jpg', 'img/b.jpg']} swaps={[T.word + 30]} size={210} />
```
- Props：`text`、`split`（左半的字母数）、`at`、`stagger`（5）、`slide`、`pictures`、`swaps`、`w`（1.3 em）、`h`（1 em）、`size`（190）、`color`、`leaveAt`、`x`、`y`、`font`、`weight`（600）。
- 数字：右半比左半晚 5 f，各收进图片下 0.12 em；图片在换图前拖影 5 f、换图后 1 f。
- 注意事项：一个 6-10 个字母的词，在两半都能读的地方拆开；图片是这个词的主语。

### HingeWord
槽位里的一个词以基线为铰链到场：从平躺翻起，同时略微上升、从灰色加深为墨色；换词时它退向来时的那种灰色、向后翻倒并升起离场，下一个词翻起。`heat` 给那一步换一条颜色路径，只在颜色有意义时用。
```tsx
<HingeWord words={['Coastlines', 'Harbours', 'Islands']} times={[T.a, T.b, T.c]} x={940} size={84} />
```
- Props：`words`、`times`、`heat`（不给：退回来时的 `grey`；或换词时用的路径，如 `HEAT_GOLD`、`HEAT_ROSE`）、`size`（72）、`color`、`grey`、`align`（`left`）、`leaveAt`、`x`、`y`、`font`、`weight`。
- 数字：7 f 内从 70 度到 0 度（expo out），上升 0.35 em；退步 9 f、五步、每 2 f 一步；离场 3 f 转到 -60 度。
- 注意事项：槽位里的一个词，不是一整行。

### GatherLine
一行字的词（或字母）散落画幅各处缓缓漂移，然后聚成一行排定的字：在单独一帧上完成，或以一次短促的 ease-in 滑移完成。
```tsx
<GatherLine text="Every note finds its place" at={T.a} gatherAt={T.a + 26} size={84} />
```
- Props：`text`、`at`、`gatherAt`、`by`（`word`、`letter`）、`mode`（`snap`、`slide`）、`dur`（4）、`spread`（`[0.5, 0.32]`）、`drift`（1080 p 下每帧 4 px）、`colors`（散落的碎块每 3 f 换一次颜色）、`size`、`color`、`leaveAt`、`x`、`y`、`font`、`weight`、`seed`。
- 数字：每块碎块待在散布范围之上网格的自己的格子里（绝不与别人重叠），沿一股共有的流向每帧漂移 3-5 px、共 15-25 f；snap 是一帧；slide 4 f ease-in。
- 注意事项：散落的碎块本来就是这一行的字号与字体，否则 snap 读作一次跳变。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-type`），以及只看那一件的命令：它的帧合在一张静帧里（在影片项目里运行；要看动起来的版本用 `render --film library-type --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| WeightLine | `library-type` | 0-89 | `node scripts/frames.mjs library --strip WeightLine` |
| BarStack | `library-type` | 90-169 | `node scripts/frames.mjs library --strip BarStack` |
| ScaleJump | `library-type` | 170-249 | `node scripts/frames.mjs library --strip ScaleJump` |
| BlockOut | `library-type` | 250-295 | `node scripts/frames.mjs library --strip BlockOut` |
| RiseLine | `library-type` | 296-387 | `node scripts/frames.mjs library --strip RiseLine` |
| MarkPhrase | `library-type` | 388-471 | `node scripts/frames.mjs library --strip MarkPhrase` |
| BlurSweep | `library-type` | 472-541 | `node scripts/frames.mjs library --strip BlurSweep` |
| RollType | `library-type` | 542-603 | `node scripts/frames.mjs library --strip RollType` |
| TrackedType | `library-type` | 604-673 | `node scripts/frames.mjs library --strip TrackedType` |
| LightWord | `library-type` | 674-753 | `node scripts/frames.mjs library --strip LightWord` |
| TileWord | `library-type` | 754-823 | `node scripts/frames.mjs library --strip TileWord` |
| DotWord | `library-type` | 824-893 | `node scripts/frames.mjs library --strip DotWord` |
| DotDive | `library-type` | 894-938 | `node scripts/frames.mjs library --strip DotDive` |
| HostType | `library-type` | 939-1038 | `node scripts/frames.mjs library --strip HostType` |
| DropWord | `library-type` | 1039-1134 | `node scripts/frames.mjs library --strip DropWord` |
| ArcToss | `library-type` | 1135-1204 | `node scripts/frames.mjs library --strip ArcToss` |
| PushApart | `library-type` | 1205-1280 | `node scripts/frames.mjs library --strip PushApart` |
| InkLine | `library-type` | 1281-1520 | `node scripts/frames.mjs library --strip InkLine` |
| ScrambleType | `library-type` | 1521-1604 | `node scripts/frames.mjs library --strip ScrambleType` |
| FaceCycle | `library-type` | 1605-1668 | `node scripts/frames.mjs library --strip FaceCycle` |
| CornerLine | `library-type` | 1669-1738 | `node scripts/frames.mjs library --strip CornerLine` |
| CutAway | `library-type` | 1739-1778 | `node scripts/frames.mjs library --strip CutAway` |
| GradientPass | `library-type` | 1779-1862 | `node scripts/frames.mjs library --strip GradientPass` |
| TypeHead | `library-type` | 1863-1918 | `node scripts/frames.mjs library --strip TypeHead` |
| CaretFollow | `library-type` | 1919-2008 | `node scripts/frames.mjs library --strip CaretFollow` |
| InlineChip | `library-type` | 2009-2092 | `node scripts/frames.mjs library --strip InlineChip` |
| EchoStack | `library-type` | 2093-2135 | `node scripts/frames.mjs library --strip EchoStack` |
| TagSlap | `library-type` | 2136-2199 | `node scripts/frames.mjs library --strip TagSlap` |
| GatherLine | `library-type` | 2200-2255 | `node scripts/frames.mjs library --strip GatherLine` |
| LightStreak | `library-type` | 2256-2315 | `node scripts/frames.mjs library --strip LightStreak` |
| ClipExit | `library-type` | 2316-2365 | `node scripts/frames.mjs library --strip ClipExit` |
| SplitWord | `library-type` | 2366-2425 | `node scripts/frames.mjs library --strip SplitWord` |
| HingeWord | `library-type` | 2426-2501 | `node scripts/frames.mjs library --strip HingeWord` |
| StepWhip | `library-type` | 2502-2561 | `node scripts/frames.mjs library --strip StepWhip` |
| PartStack | `library-type` | 2562-2611 | `node scripts/frames.mjs library --strip PartStack` |
| SlideOff | `library-type` | 2612-2643 | `node scripts/frames.mjs library --strip SlideOff` |
| EatSquares | `library-type` | 2644-2687 | `node scripts/frames.mjs library --strip EatSquares` |
| OutlineFill | `library-type` | 2688-2787 | `node scripts/frames.mjs library --strip OutlineFill` |
| WordTicker | `library-type` | 2788-2847 | `node scripts/frames.mjs library --strip WordTicker` |
| RandomFill | `library-type` | 2848-2883 | `node scripts/frames.mjs library --strip RandomFill` |
| LetterRewrite | `library-type` | 2884-2933 | `node scripts/frames.mjs library --strip LetterRewrite` |
| TokenBlocks | `library-type` | 2934-2983 | `node scripts/frames.mjs library --strip TokenBlocks` |
| GiantTruck | `library-type` | 2984-3033 | `node scripts/frames.mjs library --strip GiantTruck` |

<!-- /library:reel -->
