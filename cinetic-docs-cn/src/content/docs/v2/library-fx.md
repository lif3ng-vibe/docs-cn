---
title: "素材库：收尾特效"
---

# 素材库：收尾特效

**用途**： 为已经成立的画面收尾的图层：光、一次冲击、一种屏幕材质、一枚分析式标识。优先考虑 `LightSweep`（表面接住光）、`ChromaHit`（一次落定）、`GlyphSheen`（点题词）、`ShimmerText`（产品在运转）与 `BackdropFocus`（来客压在它的屏幕上）。不在本册：接场（`MorphBox` 是唯一兼做接场的特效，其余都是[转场](/v2/library-turns)）、摄影机运动（[camera](/v2/library-camera)）、底面（[grounds](/v2/library-grounds)；`GlowBars` 是唯一可当底面用的特效）。别处的近邻：`TrackOverlay` 与 `TrackedType`（type）、`DotScreen` 与 `DotWord`（type）及 `DotLattice`（ground）、`MorphBox` 与 `CollapsePill`（turn）及 `ActionMorph`（ui）、`StepScan` 与 `CellStack`（object）、`CornerHunt` 与 `CornerLine`（type）及 `SelectFrame`（ui）、`BackdropFocus` 与 `RackFocus`（camera）、`GlowBars` 与 `PlanetRim`（ground）相邻；见 [library.md](/v2/library#near-neighbours-across-categories)。

让画面变得丰富的收尾图层：掠过表面的光、光源上的辉光、移动物体上的跟踪标识、点阵屏、落定时的通道分离，以及一个变成下一物的圆角形状。像其他东西一样从工具包导入（`import { LightSweep, Bloom, MorphBox } from '../../kit';`）。样片带 `library-fx` 带着名字播放每一件素材；`frames.mjs library --category fx` 会列出它们。

特效是为已经成立的东西收尾的，从不独自扛起一个场景。每个表面一次，用在重要的那一刻，也绝不用来遮掩一次切镜：一道闪光、一次屏幕抖动或一段频闪从来都不是特效。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [LightSweep](#lightsweep#lightsweep) | emphasis | 12 f | 一道光泽掠过表面一次，一道柔和的钟形光、没有硬边（只有 `edge` 才有炽热的前导线），裁剪进方框内 | 卡片、按钮或玻璃面板在重要的那一刻 |
| [Bloom](#bloom#bloom) | emphasis, idle | 17 f | 光以自身颜色漫溢：在上面叠加一份模糊拷贝，受击时鼓胀一次 | 暗底上应该发光、或该脉冲一次的明亮之物 |
| [TrackOverlay](#trackoverlay#trackoverlay) | idle, emphasis | 60 f | 覆在移动物体上的动作跟踪：随它转动的方框、中心圆点、实时坐标，以及目标之间绘制的虚线弧 | 覆在移动物体上的分析感、技术感图层 |
| [DotScreen](#dotscreen#dotscreen) | idle, join | 30 f | 内容透过一张圆点网格呈现，像 LED 屏或粗网点的半调；动画改变点径即可做转场 | 一个大词或一张图片化作 LED 屏；两个画面穿过同一张网格的转场 |
| [ChromaHit](#chromahit#chromahit) | emphasis | 2 f | 受击时颜色通道分离两帧再瞬间归位 | 观众看得见的一次落定：包住落地的那件东西 |
| [MorphBox](#morphbox#morphbox) | build, join | 14 f | 一个圆角形状变成下一个（胶囊、卡片、窗口），每个阶段的内容在柔和边缘后擦入 | 承载对象：一个改变形状的表面留住视线；用于思考变成答案、胶囊变成卡片再变成窗口 |
| [GradeResolve](#graderesolve#graderesolve) | build, emphasis | 9 f | 画面切换到一张渐变映射（暖调、冷调、热成像、双色）或回到自然色，按打乱顺序逐格进行，每格都是一次硬切 | 产品在读图：分析、分割、整理一个图库；或素材逐区还原到真实颜色 |
| [Stepped](#stepped#stepped) | idle, build | 60 f | 套在任何运动上的一种处理：绘制图形一拍二，或像定格动画那样一步停 3-5 帧，每步偏出一丝，颗粒每帧都在动 | 要有手作感的拼贴或绘制场景；落定后微微晃动的剪纸 |
| [ShimmerText](#shimmertext#shimmertext) | loop | 30 f | 一行小状态字，一道更亮或更暗的光带循环掠过；词与词在各次循环之间靠硬切更换 | 产品在运转：读取、思考、构建，观众在等待 |
| [GlyphSheen](#glyphsheen#glyphsheen) | emphasis | 26 f | 光穿过字母：一条裁剪在字形内的柔和亮带掠过巨大的词一次，其下的字母提亮近白，后方一字母处带一道更淡的高光 | 巨字呈现的点题词或名字，完成的那个瞬间 |
| [PenMarks](#penmarks#penmarks) | emphasis | 7 f | 一支笔在画面上：绕着某点的手绘圈、一个圆环、带头部的弯箭头、一段折线、一个勾，以发光光线或干性马克笔一拍二画出，再按顺序收回 | 指向画面中线条款所指的那一件事 |
| [LensBulge](#lensbulge#lensbulge) | idle, enter | 14 f | 整个场景透过一面桶形镜头：中心鼓胀，边缘弯折且变暗，一丝色散边，可选加上被拍摄屏幕的像素网格 | 要让段落各镜头读作同一块正在被拍摄的屏幕的段落（设备上的鱼眼、显示器质感收尾） |
| [GlowBars](#glowbars#glowbars) | enter, idle | 34 f | 一团浓烈的彩色光从暗底一角升起，透过条纹玻璃看去：窄而柔和的光柱在光漂移时缓缓倾斜 | 暗底上单一驻留物（对话框、输入区、字标）的底面 |
| [BlobKnock](#blobknock#blobknock) | emphasis | 10 f | 一团软边色块滑入一行粗体字之下并落定；落定时整行字同时转白，没有任何字母被劈成两种颜色 | 浅底上加粗放大、道出变化的那行字 |
| [CornerHunt](#cornerhunt#cornerhunt) | idle | 45 f | 一个取景框围着一句短语游走：隐形方框四角上的小方块，每帧点亮 1-4 个，方框在三种尺寸间跳变，从不补间 | 关于寻找、取景或选择的短语，驻留期间 |
| [StepScan](#stepscan#stepscan) | loop | 16 f | 一个小方格网格，一行醒目的行按硬切逐级下移，离开的行退为中调，其余保持浅色；一个全浅的节拍，然后重新开始 | 机器逐行读取，放在说明它所读内容的那行字旁边 |
| [FrostEdge](#frostedge#frostedge) | idle, exit | 40 f | 滚动列顶部的磨砂条带：滑入的东西变柔变淡，如同隔磨砂玻璃；或整个表面从磨砂中变清晰 | 聊天或信息流在页头之下滚走，没有生硬的截断边缘 |
| [DriftField](#driftfield#driftfield) | build, idle | 70 f | 细小的发光圆点在种子位置逐一蹦现，漂移成一团松散的云；或短促的发丝线段闪现、存活几帧再滑走 | 夜底上安静的节拍；产品收集的诸多细小信号 |
| [RingBurst](#ringburst#ringburst) | emphasis | 16 f | 按下时一圈半调网点从按钮上长出并逐渐稀疏，圆点在环顶处最大；没有闪光 | 启动某事的那一次按压（录制、发送、运行） |
| [BackdropFocus](#backdropfocus#backdropfocus) | emphasis | 10 f | 提示条或对话框到来时，身后的场景略微放大、变柔、变暗，来客在其上保持清晰；来客离开时场景重新对焦 | 压在它所指屏幕上的确认、结果或通知 |
| [SliceShift](#sliceshift#sliceshift) | emphasis, exit | 40 f | 白色发丝线从顶部与底部成镜像对滑入，把一张图片切成各自下滑不同距离的横条 | 主体清晰、需要破碎或下沉的照片 |

<!-- /library:pieces -->

## 各个特效

### LightSweep
一道光泽掠过表面一次：一道宽阔柔和的辉光，光的强度在两侧按钟形衰减（没有硬边，也没有浅色条纹），裁剪在表面的圆角方框内。用于卡片、按钮、玻璃面板。`edge` 会在前导边上加一条炽热细线（金属的反光）。
```tsx
<LightSweep at={T.sweep} dur={12} w={1000} h={150} radius={36} angle={18} color="#FFFFFF" strength={0.75} width={0.5}><Prompt /></LightSweep>
```
- 数字：10-14 f，expo in-out 缓动；光带为表面的 50 %（高斯剖面），倾斜 18 deg；`blend` 为 screen（白色表面上用带色的 `color` 加 `blend="multiply"`）。
- 注意事项：每个表面一次；处处扫光就成了壁纸。

### Bloom
以自身颜色漫溢的光：在内容上叠加一份模糊拷贝，让亮部发光；`pulse` 在受击时让它鼓胀一次。
```tsx
<Bloom radius={36} strength={0.45} pulse={{ at: T.live, up: 3, down: 14, gain: 2.2 }}>{orbAndWord}</Bloom>
```
- 数字：模糊 18-40 px、强度 30-45 %；一次脉冲在 3 f 内升到约 2x，12-14 f 内回落。
- 注意事项：只用于暗底；在浅底上它会把画面变灰。

### TrackOverlay
覆在移动物体上的动作跟踪：每个目标一圈随它转动的细方框、中心一枚圆点、上方实时变化的坐标（逐帧累加），目标之间画出带箭头的虚线弧并扫过它们；可选指向画幅边缘的辅助线，或以角标代替方框。
目标可以带 `name`：设 `labels={false}` 时，名字显示在方框左上角的小胶囊（`pill`、`pillInk`）里，随方框移动、转动；设 `labels` 时名字领在坐标之前。绝不要在跟踪层旁手绘名牌：只要有什么动起来，它们就会错位。
```tsx
<TrackOverlay at={T.track} track={(f) => glyphs.map((g) => ({ x: g.x(f), y: g.y(f), w: g.w, h: g.h, rot: g.rot(f) }))} color="#FF3B4E" dot="#FFB020" corners={false} guides={false} size={24} />
<TrackOverlay at={T.scan} corners arcs={false} labels={false} color="#FFFFFF" dot={ACCENT} track={(f) => items.map((it) => ({ ...boxOf(it, f), name: it.name }))} />
```
- 数字：方框 1.8 px，圆点 10 px，标签 24 px、置于方框上方 1.5 行，弧线 1.6 px、虚线 10/8、10 f 内画入；硬切进入。
- 注意事项：目标必须真的在动（漂移、倾斜）；跟踪静止物体会显得像模板。

### DotScreen
内容透过一张圆点网格呈现：LED 屏或粗网点的半调；暗底上未点亮的点隐约可见。`amount` 让它与原内容混合，可点亮几帧或保持常亮。
```tsx
<DotScreen pitch={15} dot={0.8} amount={1} off="rgba(255,255,255,0.09)"><BigWord /></DotScreen>
```
- 数字：间距 11-16 px，点径为其 0.8，黑底上未点亮约 9 %。
- 作转场用（样片带里）：词的点在 6 f 内缩到没有（ease in），下一画面在同一网格里点亮，点径在 10 f 内从间距的 0.05 长到 0.86（ease out），随后 `amount` 在 14 f 内松到 0.55。动画改 `dot`，绝不要把 `amount` 反复开关：关键帧式的闪烁会被读成频闪。
- 注意事项：透过它显示的词需要 700 以上字重、300 px 以上字号，否则会碎裂。

### ChromaHit
受击时颜色通道分离两帧再瞬间归位。包住落地的那件东西，而不是整个画面。
```tsx
<ChromaHit at={T.land} px={14} frames={2} angle={0}><PhotoCard /></ChromaHit>
```
- 数字：2 f，先 14 px 再 10 px，第三帧干净归位。不推近也不抖动：物体自己的落定（6 f 内从 1.2 缩放到 1）负责运动。
- 注意事项：一部影片一两次，用在观众看得见的落定上；包住物体，绝不包整帧。

### MorphBox
一个圆角形状变成下一个（思考中的胶囊、回复的胶囊、卡片、窗口），没有跳变：位置、尺寸、圆角与颜色一起移动，每个阶段的颜色与内容在柔和前缘后从左到右擦入，旧内容在头几帧内清走。
```tsx
<MorphBox shadow={softShadow(4, GROUND)} stages={[
  { at: 0, box: { x: 960, y: 560, w: 140, h: 72, r: 36 }, color: '#EEF1F6', content: <Dots /> },
  { at: 16, box: { x: 960, y: 560, w: 520, h: 84, r: 42 }, color: '#FFFFFF', content: <Title />, dur: 10 },
  { at: 32, box: { x: 960, y: 560, w: 720, h: 320, r: 34 }, color: '#FFFFFF', content: <Reply />, dur: 14 },
  { at: 64, box: { x: 960, y: 560, w: 1240, h: 500, r: 28 }, color: '#FFFFFF', content: <Window />, dur: 14 },
]} />
```
- 数字：每阶段 10-14 f，从静止出发带指数尾巴（`ease.expoInOut`；阶段的 `curve` 覆盖它）；方框用 transform 定位；擦除在阶段进行到 8 % 时开始、70 % 时完成（expo in-out），所以远端边缘不留柔和色带；旧内容在阶段的四分之一内消失。
- 时钟：阶段把自己的 `at` 算作第一步，所以在 `at` 帧上方框已经移动了 1/dur，并在 `at + dur - 1` 落定；自己搭的承载层也按同样的 +1 起步。
- `wipe={false}`：没有颜色擦除也没有遮罩，颜色相互混合，内容随方框的移动依次溶解（旧的在 30 % 前消失，新的从 20 % 到 55 % 进入），两者绝不叠印，方框也绝不在几乎未动时空着。比方框高的内容（一张折回横幅的卡片）沿方框移动的底边溶解，绝不在行中间被切断。
- `morphBoxAt(stages, frame)` 返回 `{ k, t, p, x, y, w, h, r }`，即任意帧上的方框：用它给自己的一层、阴影或邻居定尺寸。阶段的 `pinned: true` 把内容放在阶段结束的位置，而不是方框左上角，于是画面大小的目的地保持不动，方框像窗口一样长到它上面。没有内容的阶段按素板生长：把屏幕给最后一个阶段。
- 注意事项：按各阶段的尺寸排布该阶段的内容；比自己的方框宽的内容会被切掉。各阶段保持同一表面色（灰的思考胶囊，然后是白）：变成强调色的阶段会被读成一次突兀的变色。

### GradeResolve
画面在自然色与一张渐变映射（暖调双色调、冷调双色调、热成像色板、双色）之间切换，按打乱的顺序逐格进行，每格都是一次硬切：产品在读取、整理或分割一个图库；或素材逐区还原到真实颜色。
```tsx
<GradeResolve at={T.read} dur={9} to="grade" palette={GRADES.warm} cols={6} rows={3} w={1500} h={600}>{tileGrid}</GradeResolve>
```
- 数字：切换在 8-12 f 内铺开；每格只在一帧上变化，绝不做淡入淡出；瓦片网格按相同的 `cols` x `rows` 排布，让每块瓦片整体变化（用 `minmax(0, 1fr)` 轨道的 CSS grid：纯 `1fr` 的行会撑到图片高度、超出方框）；方框裁掉溢出部分；`cells` 接受自带帧的显式区域（一个房间：书桌最先，窗户最后）；`to="natural"` 反向运行。
- 注意事项：给观众一个看得见的理由（产品在分析）；没有理由就让整帧变色，就是一次突兀的变色。

### Stepped
包住任何运动的一种处理：子元素按分级时钟推进（绘制图形一拍二，定格拼贴一步停 3-5 f），每一步可以偏出原位一丝，同时颗粒每帧都在动。
```tsx
<Stepped n={3} jitter={2} turn={0.8} grain={0.05}>{collage}</Stepped>
```
- 数字：绘制图形 `n` 为 2，定格动画为 3-5；每步抖动 0-3 px、0-1.2 deg；工具包的 `Grain` 用 0.04-0.06（浅底上要传 `force`）。
- 注意事项：分级的是绘制，绝不是摄影机、打字或一个跳动的数字：两个时钟显得手作，所有东西共用一个分级时钟则像低帧率。

### ShimmerText
一行小小的运转状态（“正在读取”、“正在构建”），词保持不动时一道更亮或更暗的光带循环掠过；`swaps` 在各次循环之间靠硬切换词。
```tsx
<ShimmerText text="Reading the analytics" at={T.work} period={30} pass={18} color="#9BA0A8" light="#16181C" size={38} swaps={[{ at: T.work + 60, text: 'Checking load times' }]} />
```
- 数字：光带为该行的 35 %，18 f 掠过一次，每 30 f 一轮；底色与光带的明度差约 35 %（白底上灰字配近黑光带，暗底上中调字配白光带）。
- 注意事项：只用于 UI 尺寸，一次一个状态；在两轮之间换词，绝不在一轮中途换。

### GlyphSheen
光穿过字母：一条裁剪在字形内的柔和亮带掠过巨大的词一次，其下的字母提亮近白，后方一个字母处留一道更淡的高光。
```tsx
<GlyphSheen text="Tidal" at={T.name} dur={26} size={560} fill="linear-gradient(180deg, #0F3440, #2C7F8F 70%, #8FD3DA)" />
```
- 数字：四五个字母的词用 24-28 f（每字母约 6 f），接近 linear；光带为词宽的 22 %，回声在后方 12 % 处、强度 40 %，两者都是钟形（没有脊线）；`fill` 用颜色或渐变，保持是词自己的填充。
- `strength`（0..1）：光的峰值。默认 0.95；深色词（近黑墨色填充）上用 0.4、光带放宽 1.5 倍：浅底上一条把深色墨提到白的亮带会把字形劈成两半，读作断掉的数字。
- 注意事项：一次，用在放大的点题词上；小字上会被读成闪烁。为暗底上的彩色或浅色词而设；浅底上的深色墨至多是一记轻提。

### PenMarks
旁白的笔落在画面上：绕着某点画的手绘圈、一个圆环、带头部的弯箭头、一条折线增长线、一个勾；各自以一拍二在几帧内画出、驻留、再从尾部收回。`look="light"` 发光（彩色光晕中的白色核心），用于暗底；`look="marker"` 是干性马克笔的平涂笔画。
```tsx
<PenMarks look="light" color="#5E9BFF" marks={[{ kind: 'loop', x: 960, y: 470, r: 62, at: 10, out: 66 }, { kind: 'arrow', x: 1040, y: 500, tx: 1330, ty: 440, bend: -0.35, at: 30, out: 70 }]} />
```
- 数字：圈 4-6 f（1.1 圈，半径游移 8 %），箭头 6-8 f、头部在最后五分之一，折线 10-14 f，勾 2-4 f；笔画为画幅高的 0.5 %；6 f 内收回。
- 注意事项：一次一两个笔迹，让文字承载含义；同时三个就是涂鸦。

### LensBulge
整个场景透过一面桶形镜头：中心鼓胀，直线在边缘附近弯折，边缘更暗，边圈处一丝色散边，可选加上被拍摄屏幕的细密像素网格。镜头下的不同材质读作同一块屏幕。
```tsx
<LensBulge amount={0.16} at={T.open} from={0.2} dur={14} chroma={2.5} vignette={0.24} grid={4}>{scene}</LensBulge>
```
- 缩放到填满：中心按 1 + `amount` 鼓胀，四角留在场景四角上，所以场景之外的东西（暗角）从不露面。
- 数字：`amount` 0.12-0.2（中心鼓胀 12-20 %，边缘向外弓出）；入场时从 1.5 倍量起步，10-14 f 内放松；色散边 1-3 px；暗角 25-40 %；网格 3-4 px、强度 8 %。
- 注意事项：量封顶在 0.2（`LENS_MAX`）：超过它，8 位位移贴图会出现可见的跳步。整个段落只用一个镜头，绝不在镜头之间开开关关；文字不要放进最外圈五分之一。

### GlowBars
一团浓烈的彩色光从暗底一角升起，隔着条纹玻璃（reeded glass）看去：窄而柔和的光柱在光漂移时从竖直缓缓斜向对角。给单一驻留物当底面。
```tsx
<GlowBars at={T.export} dur={34} color="#FF9A3C" rim="#D23A2A" ground="#0A0A0C"><ExportDialog /></GlowBars>
```
- 数字：条纹按画幅宽的 4.5 % 分布（横向 22 条）；升起 30-40 f，expo-out；倾斜在 3-4 s 内从 0 到 28 deg；两重色相，炽热内核加更深的边缘；`ground` 用 #rrggbb 颜色。
- 注意事项：浓烈饱和，绝不微弱（画面背后一道苍白的渐变就是糊弄）；垫在一个驻留物后面，绝不垫繁忙的 UI。

### BlobKnock
一团软边色块滑入一行粗体字之下并落定；落定时整行字同时转白，文字在颜色之上照常可读，也没有任何字母被劈成两种颜色。
```tsx
<BlobKnock text="From draft to shipped" at={T.line} dur={10} from={0.84} to={0.53} color="#2747D9" ink="#141519" size={120} />
```
- 数字：两团瓣状色块按该行的方框取尺寸（主瓣比该行两侧各宽 8 %，上下各为字号的 0.55 / 0.7；右上方拖着一团更小的），边缘柔化为高度的 0.8 %；10 f 内按 expo-out 从 `from` 移到 `to`，随后每帧 1 px 漂移；该行在行程的 75 % 到 95 % 之间整块从 `ink` 转成 `knock`。
- 注意事项：一行粗体字，画幅高的 6 % 或更多；`ink` 用色块的颜色或深色墨（色块滑入时深色墨依然可读），绝不用第二种色相；`to` 保持在离该行中心几个百分点之内，让落定的色块盖住它。

### CornerHunt
一个取景框围着一句短语游走：隐形方框四角上的小方块，每帧点亮 1-4 个，方框在三种尺寸间跳变，从不补间；短语完成时四角全亮落定。
```tsx
<CornerHunt at={T.find} until={T.find + 46} w={520} h={70} color="#141519" />
```
- 数字：小方块为画幅高的 2.2 %；每 2 f 一个新状态；围着宽约画幅 18 % 的短语的三种方框：紧（宽的 1.4x、高的 3.8x）、宽（4.1x 乘 5.1x）、中（2.6x 乘 5.1x）。
- 注意事项：一句短语，用于驻留期间；绝不围着滚动的正文转。

### StepScan
一个小方格网格，一行醒目的行按硬切逐级下移：离开的行退为中调，其余保持浅色；最后一行之后整个网格全浅一个节拍，扫描从头再来。一台机器在读取。
```tsx
<StepScan at={T.read} cols={4} rows={4} color="#E8492B" />
```
- 数字：4 x 4 格，每格为画幅高的 4.5 %，间隔 0.75 格；每行停 6、4、1、4 f，全浅 1 f（刻意不均匀）；色调 100 %，刚离开的行为 45 %，浅色 18 %；`axis="col"` 按列扫描。
- 注意事项：小而只用一次，放在说明所读内容的那行字旁；绝不全屏。

### FrostEdge
滚动列顶部（或底部）的一条磨砂带：滑入其中的东西变柔变淡，像从磨砂玻璃下穿过，于是聊天或信息流在页头之下滚走，没有生硬的边缘。`clearAt` 让整个表面从磨砂开始、变得清晰。
```tsx
<FrostEdge w={900} h={710} band={170}><Messages style={{ transform: `translateY(${-scroll}px)` }} /></FrostEdge>
```
- 数字：条带为列的 18-24 %；靠边处模糊至多 10 px，内容横穿时淡出；变清晰的表面从 14 px 模糊加 60 % 白幕起，14-18 f 内变清晰。
- 注意事项：条带必须压在某个东西之下（页头、头像、画幅边缘）；悬在空处会被读成一团污痕。

### DriftField
细小的颗粒在种子位置逐一蹦现，发光并缓缓漂移成一团松散的云，铺在暗底上；或设 `shape="dash"`，变成闪现、存活几帧再滑走的短促发丝线段。
```tsx
<DriftField at={T.night} count={28} rate={2.5} area={[0.18, 0.18, 0.66, 0.52]} avoid={[0.3, 0.62, 0.4, 0.12]} color="#4A6BFF" />
```
- 数字：每 2-3 f 一个新点；点为画幅高的 0.45-1.2 %，蹦现时过冲到 1.15x、4 f 内回到 1x；每帧漂移 0.2-0.6 px；线段为宽的 2-4 %、1 px，存活 4-8 f。
- 注意事项：给安静节拍用的纹理；别让它进文字方框（`avoid`），绝不是受击时的彩纸。

### RingBurst
按下时，一圈半调网点从按钮上长出并逐渐稀疏：圆点在环顶处最大，向两侧缩到没有。场景可以为这次按压略微变暗（`dim`）；绝没有闪光。
```tsx
<RingBurst at={T.press} dur={16} x={960} y={540} from={70} to={420} color="#F07A2E" dim={0.12} />
```
- 数字：16 f，expo-out，长到画幅高的 30-40 %；光带起始为高度的 18 % 宽，结束时 6 %；网点按 1.5 % 间距分布；`dim` 0-0.35，6 f 内压下、10 f 内回弹。
- 注意事项：一次，用在启动某事的按压上；按钮本身也随之下沉。

### BackdropFocus
提示条、对话框或结果到来时，身后的场景略微放大、变柔、变暗，来客在其上清晰落座；从 `outAt` 起来客离去，场景重新变锐。
```tsx
<BackdropFocus at={T.done} outAt={T.done + 46} front={<Toast />}><PricingView /></BackdropFocus>
```
- 数字：从静止出发的临界阻尼（`dur` 为 10 f 时，0.3 处走完一半）：场景到 1.03x、8 px 模糊、30 % 变暗，驻留期间再缓慢推近（`push`，每秒 0.6 %；0 表示保持不动）；来客晚 2 f、8 f 内从 0.94x 进入；回去的路程 8 f。
- 注意事项：一次一个来客；穿过模糊仍要让场景可辨认。

### SliceShift
白色发丝线从顶部与底部成镜像对滑入，把一张图片切成横向条带；随后每条按自己的量下滑，主体被切开并下沉。
```tsx
<SliceShift at={T.break} pairs={3} dur={30} sink={0.2}><Photo src={portrait} /></SliceShift>
```
- 数字：3 对，每条线 8 f 内滑入，彼此相隔 4 f；条带在 30 f 内最多下滑高度的 `sink`（默认 0.09，要让人看得清下滑用 0.2），中间的下滑最多；1080 下线条 1 px，白色、不透明度 85 %。
- 注意事项：只用于照片与视频素材，且每条带里都要有形状（地平线、主体、岩石）：平坦天空上只剩发丝线，会被读成扫描线故障；用在 UI 或文字上则像渲染错误。

## 辅助件
这些特效使用素材库的 SVG 滤镜（`PixelFilter`、`SmearFilter`、`SplitFilter`，位于 `src/kit/library/_shared.tsx`；见 [library-turns.md](/v2/library-turns#helpers)）。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-fx`），以及只看那一件的命令：它的帧合在一张静帧里（在影片项目里运行；要看动起来的版本用 `render --film library-fx --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| LightSweep | `library-fx` | 0-65 | `node scripts/frames.mjs library --strip LightSweep` |
| Bloom | `library-fx` | 66-129 | `node scripts/frames.mjs library --strip Bloom` |
| TrackOverlay | `library-fx` | 130-209 | `node scripts/frames.mjs library --strip TrackOverlay` |
| DotScreen | `library-fx` | 210-293 | `node scripts/frames.mjs library --strip DotScreen` |
| ChromaHit | `library-fx` | 294-365 | `node scripts/frames.mjs library --strip ChromaHit` |
| MorphBox | `library-fx` | 366-465 | `node scripts/frames.mjs library --strip MorphBox` |
| GradeResolve | `library-fx` | 466-525 | `node scripts/frames.mjs library --strip GradeResolve` |
| Stepped | `library-fx` | 526-585 | `node scripts/frames.mjs library --strip Stepped` |
| ShimmerText | `library-fx` | 586-685 | `node scripts/frames.mjs library --strip ShimmerText` |
| GlyphSheen | `library-fx` | 686-735 | `node scripts/frames.mjs library --strip GlyphSheen` |
| PenMarks | `library-fx` | 736-819 | `node scripts/frames.mjs library --strip PenMarks` |
| LensBulge | `library-fx` | 820-869 | `node scripts/frames.mjs library --strip LensBulge` |
| GlowBars | `library-fx` | 870-959 | `node scripts/frames.mjs library --strip GlowBars` |
| BlobKnock | `library-fx` | 960-1009 | `node scripts/frames.mjs library --strip BlobKnock` |
| CornerHunt | `library-fx` | 1010-1075 | `node scripts/frames.mjs library --strip CornerHunt` |
| StepScan | `library-fx` | 1076-1135 | `node scripts/frames.mjs library --strip StepScan` |
| FrostEdge | `library-fx` | 1136-1199 | `node scripts/frames.mjs library --strip FrostEdge` |
| DriftField | `library-fx` | 1200-1289 | `node scripts/frames.mjs library --strip DriftField` |
| RingBurst | `library-fx` | 1290-1339 | `node scripts/frames.mjs library --strip RingBurst` |
| BackdropFocus | `library-fx` | 1340-1419 | `node scripts/frames.mjs library --strip BackdropFocus` |
| SliceShift | `library-fx` | 1420-1479 | `node scripts/frames.mjs library --strip SliceShift` |

<!-- /library:reel -->
