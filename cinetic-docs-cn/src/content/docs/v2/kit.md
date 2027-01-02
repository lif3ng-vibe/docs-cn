---
title: "工具包：API 参考"
---

# 工具包：API 参考

一切都在影片项目的 `src/kit/` 里，并从同一个地方导入：

```tsx
import { Words, Camera, At, ease, at, mix, springAt, springs, Card, Brand, Cues, Music } from '../../kit';
import { sfx } from '../../sfx'; // written by scripts/sfx.mjs get
```

动效素材库（library）（成型的文字动作、转场、特效、产品 UI 与宿主屏幕，从同一个地方导入）是默认词汇表：见 [library.md](/v2/library)，用 `node scripts/frames.mjs library` 查找素材件。本文件是它之下的基础构件的 API。

除非你在 `src/films.ts` 里改，帧率都是 30 fps。位置以 px 计，落在影片的画幅内（除非影片在 `src/films.ts` 里设了 `width`/`height`，否则是 1920x1080；`useVideoConfig()` 给出它们）。每个组件自己读取当前帧；你传入的是取自影片时间线对象 `T` 的**起始帧**。

## 目录
1. 运动核心（`motion.ts`）
2. 文字（`type.tsx`）
3. 摄影机（`camera.tsx`）
4. 世界（`world.tsx`）
5. 产品 UI（`ui.tsx`）
6. 转场（`turns.tsx`）
7. 标识与图标（`icons.tsx`）
8. 声音（`sound.tsx`）
9. 字体（`fonts.ts`）
10. 项目结构与脚本
11. 已弃用

---

## 1. 运动核心

| 函数 | 作用 |
|---|---|
| `ease.out` | expo out，`cubic-bezier(0.16, 1, 0.3, 1)`：30 帧或更久的到达（更短会生硬地落定；优先用 `approach`） |
| `ease.soft` | quint out `(0.22, 1, 0.36, 1)`：厚重的到达（主卡、组合字标） |
| `ease.snap` | `(0.05, 0.9, 0.1, 1)`：细微的 UI 突现、芯片、光标目标 |
| `ease.inOut` | expo in-out `(0.87, 0, 0.13, 1)`：从静止出发、又在静止中结束的移动 |
| `ease.glide` | quart in-out `(0.76, 0, 0.24, 1)`：轻缓的长横移 |
| `ease.in` | expo in `(0.7, 0, 0.84, 0)`：离开，以全速结束 |
| `ease.back` | `(0.34, 1.36, 0.64, 1)`：约 6 % 的过冲；少用，绝不用在数据、摄影机或一行文字上（落定用 `settle`） |
| `ease.linear` | 只用于颜色、时钟与真实速率 |
| `ease.expoOut` / `expoIn` / `expoInOut` | 真正的指数曲线（每帧都走掉剩余距离的固定比例）：尾巴长，没有死停；`expo(k)` 按你给的比率造一条（默认 6，8 更锐，4 更柔） |
| `at(frame, start, dur, curve = ease.out)` | 一次移动的进度 0..1，已钳制 |
| `mix(p, from, to)` | 把进度映射成一个值（不钳制，所以弹簧可以过冲） |
| `springAt(frame, fps, start, config)` | 从 `start` 起的弹簧进度；预设见 `springs.ui / card / pop / heavy` |
| `envelope(frame, start, end, inDur, outDur)` | 为来了又走的东西给出 0 -> 1 -> 0 |
| `stagger(i, base = 3, jitter = 0)` | 第 `i` 项的递减延迟（`base * i^0.82`），让列表加速就位 |
| `accel(frame, start, dur, r = 1.45)` | 加速的退场（每帧的步长是上一帧的 `r` 倍），以峰值速度结束 |
| `creep(frame, start, dur)` | 停留期间的 0..1 expo-out：`scale(1 + 0.012 * creep(...))` 让驻留镜头保持生命 |
| `landBlur(frame, start, px = 6, frames = 4)` | 镜头带着运动到来时随之变清的模糊 |
| `carry(frame, cutAt, v, dur)` | 供以出镜速度 `v` 进入、再落定到 0 的镜头使用的偏移 |
| `logScale(from, to, p)` | 指数缩放（每个尺度上视觉速度相等）：凡超过 1.5 倍的缩放都用它 |
| `logMix(p, from, to)` | 用于缩放的 log 空间混合：每帧同一比率 |
| `approach(frame, start, halfLife = 6)` | 0..1，每过 `halfLife` 帧走掉剩余距离的一半：带着运动的到达，绝无死停 |
| `settle(frame, start, halfLife = 8)` | 0..1，从静止出发的临界阻尼：起步速度为零，`halfLife` 时走到一半，不过冲，指数式余韵 |
| `follow(frame, [[f, v], ...], halfLife = 8)` | 追赶各帧所设目标的值；新目标让路径转弯而不让速度跳变（光标、重新取景的摄影机） |
| `chain(frame, [[f, v], ...])` | 关键帧作为一个手势：速度穿过每个关键帧（无棱角、无停顿），两端静止，从不过冲 |
| `live(frame, { drift = 5, push = 0.006, breath = 0, roll = 0.12, start, seed, fps })` | 停留时的闲置运动：缓慢的亚像素漂移、一次 log 空间的推进（每秒 0.6 %）与滚转；`.transform` 或 `{ x, y, scale, rotate }` |
| `keys(frame, [[f, v], ...], curve)` | 关键帧化的值：各自独立的移动，每个都从静止到静止（一个手势用 `chain`） |
| `onTwos(frame, n = 2)` | 供数字之物（像素、字形、定格动画）使用的阶梯时钟 |
| `rand(seed)` | 确定性的 0..1 |
| `sec(s, fps)`, `clamp(v)` | 辅助函数 |

模式：
```tsx
const f = useCurrentFrame();
const p = approach(f, T.card, 6);                 // arrive (already moving), long tail
const q = accel(f, T.cardOut - 10, 10);           // leave at speed
const style = { transform: `translateY(${mix(p, 80, 0) - q * 900}px) scale(${mix(p, 0.94, 1)})`, filter: `blur(${mix(p, 8, 0) + q * 20}px)` };
```

用 `transform` 移动，绝不用 `left`/`top`/`margin`/`width` 或变化的 `fontSize`：布局值会吸附到整像素，所以慢速移动会走台阶（60 帧里移动 20 px，一半的帧是静止的）。用 `node scripts/frames.mjs motion out/main-preview.mp4` 测量渲染；规则见 [motion/entrances.md，平滑运动](/v2/motion-entrances#smooth-motion)。

## 2. 文字

**`<Words>`** 逐单元构建一行。
- `text`、`start`、`by: 'word' | 'char' | 'line'`（`by="line"` 时用 `\n` 换行）。
- `arrive`：`rise`（带几度倾斜的遮罩上升）、`blur`、`scale`、`drop`（弹簧）、`slide`（整行作为一个整体滑入；字间距从不改变）、`flip`（3D）、`cut`（每个单元在自己那帧出现，没有渐入：用于音乐上的节奏）。
- `gap`（单元之间的帧数，递减）、`dur`（每个单元的帧数）、`times`（每个单元的确切起始帧）。
- `born="#hex"` + `settle`：每个单元以某种颜色诞生，随后落定为整行的颜色（新生的词在发光）。
- `accent={['word']}` + `accentStyle`：给选中的词做样式（强调色；斜体衬线词每部影片至多一次）。标点从不上色：带强调或 born 着色的词，其尾随的 `. , ! ? : ;` 保持整行的颜色（`tintPunctuation` 可关闭这一点）。
- `<Words>` 从一开始就排好整行（尚未到达的词保留自己的位置），所以逐词生成的行在完成之前会偏离中心：要做一个逐词生长的居中行，用会重新居中的 `<Build>`。
- `leaveAt`、`leave: 'cut' | 'rise' | 'fall' | 'blur' | 'scale'`、`leaveDur`：从 `leaveAt` 起词离开且不再回来。默认是 `cut`（那一帧消失）；`rise` 与 `fall` 在一道合拢的遮罩后面出场；`blur` 与 `scale` 会淡出，不用于陈述（文字上升时从不淡出）。没有 `leaveAt` 时词就留着。
- 用 `born` 时 `style` 必须带上颜色。另有 `align`、`width`。

```tsx
<div style={{ fontFamily: fonts.inter, fontWeight: 500, fontSize: 140, letterSpacing: '-0.02em' }}>
  <Words text="Ship it tonight" start={T.title} arrive="rise" gap={4} style={{ color: INK }} accent={['tonight']} accentStyle={{ color: ACCENT }} />
</div>
```

**`<Build words={['Your', 'work,', 'handled.']} times={[T.a, T.b, T.c]} born="#hex" style={{ fontSize, color }} />`** 是一种追加式 build：每个词在自己那帧加入居中的行（把它们放在音乐的拨弦上），整行随之重新居中，大部分位移发生在最初几帧，新词随行一起进来。宽度按真实字体测量。一个词可以是一个槽位，在行里容纳一件物件：`{ slot: 190, node: <Brand name="claude" size={170} /> }`（宽度以 px 计；标识像词一样加入句子）。`swaps={[{ at: T.draw, index: 0, word: 'Draw' }]}` 在其所在帧就地替换一个词（"Snap it" 变成 "Draw it"）：旧词像 `<Swap>` 里那样滚出，新词滚入（`swapDur`，默认 10 f），整行按新宽度重新居中；槽位也能换。与 `<Words>` 相同，着色词的标点保持整行的颜色。
**`<SlotLine before="Lands in" items={[{ mark, name }]} times after="." nameStyle slot enter style />`** 一句话的槽位会在标识之间滚动，是集成的整合形态：槽位之前的词保持不动，在 `times` 的每一帧，标识与名字滚到下一项，同时整行重新居中（`times[0]` 是行已就位的那一帧；`enter` 先构建槽位之前的词）。标识的尺寸取字号的大约 0.85（`slot` 默认是其 1.15 倍）。
**`<Swap items={['design', 'code', 'ship']} start every={24} dur={12} times />`** 一个槽位，它的词滚向下一个（items 可以是节点：一个标识加一个名字；`times` 设定每一项接管的那一帧；`enter` 让第一项进来）。
**`<Typing text start cps={17} caret placeholder />`** 与 **`useTyped(text, start, cps)`**（返回 `{ shown, done, doneAt }`）：一路可信到结尾的节奏（名义 17，算上带 seed 的迟疑以及空格与标点之后的停顿，约每秒 15 个字符）；时间不够时，把前缀显示为已敲出、只敲剩余部分，或者缩短整句。`burst`（剩余部分一次落下）已弃用（[第 11 节](#11-deprecated#11-deprecated)）：绝不用它。`keyFrames` 是每个键的帧（给其中一些放按键音，用它驱动一台跟随光标的摄影机）。
**`typingTimes(text, start, fps, cps)`** 以纯函数给出同样的节奏（组件之外做按键音、摄影机）。
**`<Scramble text start per={1.5} flicker={8} />`** 字母从字形中解码出来，自左向右：只用于短标签。
**`<Odometer value from start dur prefix suffix sep decimals roll />`** 用滚轮计数；低位数字变化快，高位最后进位，每一位数字都清晰。`roll="step"`（默认）在每一帧都显示完整的数字，所以没有哪一帧的数字停在滚动中途被裁切；`roll="smooth"` 是旧的连续滚轮（`blur` 给它加运动模糊；保持 0：数字拖影会被读作故障）（`decimals={1}` 用于 92.4）。
**`<Marker start dur color>`** 扫过一个词背后的一道高亮。
**`<Output text start hold travel from={{ x, y, size }} to={{ x, y, size }} born style />`** 产品的结果以大尺寸看一次：它的关键词以巨字切入（`from`），在缓慢蠕动的停留中保持，随后以 UI 的尺寸移进 UI 中它的位置（`to`）；UI 自己的文案用 `outputLanded(start, hold, travel)` 来放。
**`useTextWidth(text, style)`** 一段文字按真实字体排出来的宽度（把一个 tile、一个标识或一条下划线恰好放在一个词之后）。
**`useGlyphBox(text, style, index)`** 与 **`useWordBox(text, style, index)`** 给出某个字符或某个词在已排定的行里的位置，像 `useTextWidth` 一样在浏览器里测量（渲染会等它）：从行盒左上角起以 px 计的 `{ x, y, width, height, cx, cy, ink, baseline, xMid }`；`ink` 是画出来的形状（o 的碗形），`xMid` 是 x 高度中心的 y（把物件对齐到一个小写字母的中心用 `cx, xMid`）。负索引从末尾数起（`-1`：最后一个字符）。传入画这行字时用的 `lineHeight`（`<Words>` 设 1.04）。**`useTextLayout(text, style)`** 一次给出整行（`width, height, baseline, xHeight, xMid, chars, words`）。用于"摄影机扎进那个 o"或"最后一个词移进标识"（绝不让标点变成物件）：对中心在 (X, Y) 的行，字形在 `X - L.width / 2 + g.cx, Y - L.height / 2 + g.cy`。
**一行字以同样的位置和尺寸跨过剪辑点**（"那个词还在被读"）：只画这行字一次，放在转场之上的一层里（转场或两个 Sequence 之后的兄弟节点，绝不放进 `from` 与 `to` 里面），用一个 style 对象与固定坐标；它背后的东西切换。当每个场景都必须拥有这行字（之后它随场景 B 移动）时，用同一个组件以相同的 `style`、`left` 与 `top` 渲染两边，并用上面的公式配合 `useTextLayout(text, style)` 定位任何要停靠到它的东西；句子的后半段以与前半段相同的基线到达场景 B。`ScaleJump`（library-type.md）让一个词跨过一次尺寸变化。
**`mixColor(a, b, p)`** 混合两种颜色。

## 3. 摄影机

**`<Camera keys={[{ f, x, y, zoom, rx, ry, rz, curve, cut }]} perspective={2200}>`** 把一个 1920x1080 的世界包进一个 3D 舞台。`x, y` 是平移（px），`zoom`（log 空间），`rx` 把世界向后倾（俯视），`ry` 转动，`rz` 滚转。每个关键帧的 `curve` 塑造到达它的行程（默认 `ease.inOut`），或分别用 `curves: { pan, zoom, rot }`（一次先 in-out 摆动再 ease-in 缩近的俯冲）；`cut: true` 在那一帧直接跳变（猛推、硬取景）。`cam={...}` 设定一台固定摄影机；`origin="x% y%"` 设定缩放与环绕所绕的点（默认中心）；`perspective`（默认 2200 px）决定纵深被读出的强度：以世界内部为铰链的大物件（一扇门、一个盖子）在短 perspective 下会朝镜头摆过来，所以给它自己的一层，用更长的 perspective。要给关键帧化的摄影机加一个偏移，就加在 `camAt(frame, keys)` 返回的值上（`cam={{ ...c, x: c.x + dx }}`）；直接替换 `x`/`y` 会把关键帧化的平移丢掉。
**`<At x y z rx ry rz scale anchor>`** 把子元素放进世界（z 朝向摄影机）。
**特写里的 CSS 3D 方块**：`Camera` 用 2D 的 `scale()` 缩放，所以 `<Box>` 的高度（它朝向镜头的纵深）不随缩放增长：底面积变成三倍，高度不变，顶面会相对侧面漂移并倾斜。把方块摆放成顶面贴在世界平面上（`<At z={-h}>`：顶面在 z 0，侧面在它之下向后退）；这样那个面就与平坦的世界完全一样地缩放，在任何缩放下都保持平坦。要拍侧面的特写，按特写的尺寸搭建方块并用平移取景，或者用 `z` 把它移向镜头，绝不靠缩放摄影机。
**`safeBox(frameW, frameH)`** 主体与方框文字都留在框内（竖幅影片：避开顶部与底部的平台 UI）。**`camSmear(frame, keys)`** 按摄影机自身的速度给出 px 计的运动模糊（快速移动时施加到世界组上）。**`fillZoom(w, h, frac = 0.8)`** 让一个 w x h 方框充满画幅的缩放。**`diveZoom(w, h)`** 一个方框恰好盖满画幅的缩放（扎进一个元素，在该帧切到它的内部）。**`toScreen(cam, x, y, z?, { perspective, frameW, frameH })`** 世界里的一个点在 `<Camera>` 下落在屏幕哪里，倾斜或转动也算（返回 `{ x, y, scale }`：让一张飞卡、一场泛洪、一次 `Relay enter` 或一个指针恰好从物件所在处出发）。**`drift(frame, dur, push, turn)`** 加给驻留摄影机的一次活的推进与转动。`shake()` 已弃用（[第 11 节](#11-deprecated#11-deprecated)）：绝不让屏幕抖动，落定时刻也不例外。

```tsx
<Camera keys={[{ f: 0, zoom: 1.6, rx: 18 }, { f: 30, zoom: 1, rx: 8, curve: ease.out }, { f: 90, zoom: 1.04, rx: 6, curve: ease.glide }]}>
  <At x={960} y={540}><Card t={ui} w={900}>...</Card></At>
  <At x={1500} y={300} z={-400}><Chip t={ui}>Synced</Chip></At>
</Camera>
```

## 4. 世界

- **`<Ground color light tint>`** 一种平色、干净的地面（默认形态）。`light` 是可选项，用于 3D 舞台上需要一片光地板的物件：它把一片宽大的区域沿地面自身的色相提亮，并恰好落回地面的颜色（绝无暗角；深色地面提亮 14 %，浅色提亮 2.5 %；`light={{ x, y, size, amount }}` 给它定位；`tint` 给提亮区一个相邻的色相）。绝不用淡淡的渐变做影片的地面。
- **`<Field colors points drift speed seed>`** 与 **`<Aura base blobs speed>`**：相邻色相的柔和漂移色场，保留它们只是为了旧影片还能编译。绝不用作地面（发白的渐变色场显得廉价）；至多作为设计过的场景内部的光。
- **`softShadow(level = 3, ground)`** 一个 CSS box-shadow：一条接触线加 5 层，每层的偏移与模糊翻倍、各带百分之几的 alpha、按 `ground` 的色相着色、光来自上方。`level` 是高度：1 一个芯片，2 一张静置的卡，3 一张抬起的卡（主题默认），4-5 一个主角物件，6-8 一台设备或一个模态。把真实地面给它（`{ ...lightUI, shadow: softShadow(3, PAPER) }`）；绝不用单一生硬的黑色阴影。
- **`<CornerMarks w h inset size color shape="dot" | "bracket" appear x y>`** 四个小角标，为不带边框的一行字或一个组件围出边框（父盒内 w x h 四角上利落的方块或括角）。从 `appear` 起它们带一小段滑动逐个到达。一次只为一个被框住的东西做结构，不是每个元素都加。
- **`<Defocus z focusZ aperture max>`** 供形状用的景深：按子元素与对焦平面的距离模糊它（`aperture` 每 100 单位几 px，`max` 是上限）；动画化 `focusZ` 来拉焦点。用于卡片、图标、照片与物件；绝不用于文字块（模糊的词会被读作失误；把文字变暗或移开）。
- **`<GridLines size color thickness start reveal>`** 一个线网格；放进带 `rx` 的 `Camera` 里就成了地板。
- **`<Box w d h color top front side topContent frontContent sideContent radius edge shadow bevel material ground>`** 一个自上方受光的 CSS 3D 实体块：顶光的面渐变、面与面相接处 1 px 的亮边，以及分两段的接触阴影（贴地处收紧，随高度变宽变柔；`ground` 为它着色）。`material`：`matte`（默认）、`gloss`（一条镜面高光带，边缘更亮）、`glass`（着色的透明面）。`bevel`（px）只用光把边缘变圆；真正圆角的实体是 `GLView` 里的 `glRoundedBox`。以 CSS 渐变给出的面会按原样使用；`flat` 把每个面涂成一种纯色（没有顶光渐变；亮边保留）。
  `shade(hex, amt)`、`mixLab(a, b, p)`、`liftColor(c, amt, tint)` 混合颜色（后两者在 OKLab 里）。
- **`<DepthStack items={[{ f, node }]} x y scale lift blur dim push rise sharp>`** 一架深度梯子：每来一件新项，旧项就被推后一个槽位（更小、抬升，默认还更糊更暗）。注意：只要项里带词，默认的模糊与调暗就打破了"文字要么可读、要么缺席"；传 `sharp`（旧项保持清晰与全强度，深度只来自缩放与抬升）：`<DepthStack sharp items={msgs} y={600} />`。模糊默认只留给形状。
- **`<Beam open color x w0 w1 floor>`** 一道自上方来的硬边光束；**`<Pool open color x y>`** 它在地板上的光池；**`<GlassPanel w h tint lit sheenAt>`** 深色或平坦地面上的玻璃，由一段受光渐变、一条顶边框与一条内边组成。
- **`lerpBox(p, a, b)`**（运动）一个方框变成另一个：位置、尺寸与圆角一起走，所以一块板可以看得出地变成一条杆，再变成一张卡。
- **`<Glow x y r color strength pulse>`** 尺寸与其光源相配的一团光。**`<Sheen start dur angle>`** 光穿过玻璃一次。
- **`<Grain amount still force ground>`** 胶片颗粒，最顶层，0.03-0.06：用于照片与实拍素材。在浅色地面上（luma 0.6 或更高，从已挂载的 Ground、Field 或 Paper 找出，或来自 `ground`），除非 `force` 否则什么也不画：平坦浅色地面上的颗粒读作泥泞，不是胶片。色带是 `<Dither>` 的职责（Ground 与 Field 自带它）。
  **`<Paper color fibre>`** 一块静止的纸面地面（不给 `color`：只有纤维，可叠在其他层之上），**`<Stroke d start dur color width wobble>`** 一条自己画出来的手绘线（草图、下划线、圈），**`<Vignette amount color>`** 变暗的边缘：为旧影片保留；影片不用它（不加暗角，见 SKILL.md）。

## 5. 产品 UI

主题：`lightUI`、`darkUI`；铺开一个并设品牌：`const ui: Theme = { ...lightUI, accent: '#E8572A', font: fonts.inter }`。字段：`surface ink muted line fill accent accentInk radius font mono shadow`。强调色默认是墨迹（设成品牌的）；`shadow` 是中性地面上的 `softShadow(3)`：把影片的地面传给它（`shadow: softShadow(3, GROUND)`）。每个表面（Card、Window、Bubble、Toast、Chip、InputBar）都取主题的阴影；`Phone` 与 `Laptop` 用一个 `ground` 取自己的阴影。

- **`useArrive(start, kind = 'card' | 'pop' | 'ui' | 'heavy', from)`** 返回 `{ p, style }`：弹簧上的上升、缩放与去模糊。
- **`<Card t w h pad glass>`**、**`<Window t w h title>`**（应用外壳）、**`<Bubble t from="me|them" start size>`**（从自己的角落弹出）、**`<Thinking color size>`**（三个弹跳的圆点）、**`<InputBar t text start w size placeholder cps leading sendAt>`**（打字、点亮发送按钮、按下它）、**`<Row t icon title sub trail size>`**、**`<Chip t icon tone>`**、**`<Toast t start icon title body>`**、**`<Terminal t w h lines={[{ f, text, kind: 'cmd' | 'out' | 'ok' | 'dim' }]} chrome>`**（微距里满帧的终端用 `chrome={false}`）、**`<Progress t start dur>`**、
  **`<Button t label pressAt primary icon>`**（按下时下沉并变亮）、**`<Avatar name color size src>`**。
- **`<StatePill t states={[{ f, label, bg, ink, icon }]}>`**：一个在各帧上改变状态的标签（Connect -> Synced）：一次硬切配一个突现与一次变色。当指针会显得琐碎时，用状态变化来演 UI。
- **`<Cursor keys={[{ f, x, y, curve }]} clicks={[frame]} size start exitAt>`**：一支真实的箭头指针；路径走弧线（绝不是直线），快速移动时会前倾，静止时以 2 px 的漂移闲置，按下时下沉；`follow={{ from, to, at: (f) => ({ x, y }) }}` 让它骑着被拖动对象自己的路径走。`cursorAt(frame, keys)` 把它的位置给那些跟随它的东西；`<CursorShadow keys size>` 加一道落下的阴影，当尺寸偏大的光标落下时向内收拢。
- **`<Phone w frame screen>`** 与 **`<Laptop w frame base screen>`**：平坦而精确的设备外框，屏幕是任何 UI 的槽位（`children` 按屏幕尺寸摆放：手机是 2.8 % 边框内的 `w x w * 2.167`，笔记本是 `w x w * 0.625`）。用 transform 或放进 `<Camera>` 来摆姿势；当实拍镜头没有面向镜头的屏幕时，切到其中之一。
- **`<LockSwap anchor artefact hosts={[{ f, node }]} end push>`**：物件锁定的切换：产物定在原地（给它一个 `live` 闲置），各宿主踩着节拍在它背后切换，且每个都已带着推进，于是每次切换的两侧都在动；`artefact` 可以是 `(i) => node`，按宿主重新着色。
- **`<Relay anchor={{ x, y }} artefact={node} hosts={[{ f, node }]} lift>`**：作为接力的集成：产物钉在屏幕上的一点，各宿主（每个都是你搭的一段满帧构图：一张满出血的页面、一块倾斜的平面、一个微距裁切）在它们各自的帧上于它背后变换，每次切换带一个小落定（宿主上的 `pose` 会在宿主倾斜时让产物一起倾斜）。
  `enter={{ f, from: { x, y, scale } }}` 让产物从产品造出它的地方飞进来，落在第一个宿主上。产物会被放大到跨过画幅的 `minWidth`（默认 0.55；0 关闭此功能）：它是要读的东西。见 [cards-ui.md](/v2/motion-cards-ui#relay)。
- **`<PartnerSurface t brand file kind="chat|tracker|mail|doc" title items={[{ f, who, text, meta }]} landAt>`**：产品的产物落进另一个产品（频道里的一条消息、看板里的一项）：一个通用表面，头部放着那个产品真实的标识；`landAt` 处的那一项带着点亮到达。集成要演成"在使用"，不是标识行列。
- **`<Spinner start doneAt size color done>`**：工作中 -> 完成：一道每帧走 45 度、最终合拢成勾的圆弧。
- **`<Wall cols rows w h gap start wave from event={{ at }} render={(i, e) => ...}>`**：同一件事的多数，从中心以一道收紧的波填满；做数量主张时，配一次摄影机拉远（几个奇观之一，见 [cards-ui.md](/v2/motion-cards-ui#wall)；不是默认项）。每一项都必须是真实内容（真实的标题、真实的行），绝不用灰色占位条。`event={{ at, wave }}` 从同一原点启动第二道波，`render(i, e)` 接收该项在这道波里的进度（0-1）：每一项只做一件事（从草图翻成实物、染上强调色、点亮自己的行），正是这一点让数量有了意义。`start` 设在很久以前时整面墙完整显示。
- **`<ChatStack t msgs={[{ f, from, text }]} w bottom size fadeAbove>`**：锚定在底部的聊天；每条消息硬切进入并上升，越旧的越靠上、按新旧程度变糊。
- **`focusStyles(p, accent)`** 返回 `{ chosen, rest }` 两种样式，用来隔离一个元素（圆环 + 抬升，对比模糊 + 调暗）。

在手机屏幕上也读得清的尺寸：UI 文字 26-40 px，行 30+ px，卡片宽 900-1300 px，摄影机对主体 1.1-1.5 倍。要高级、细节充分的 UI，从素材库的素材件与它的设计基准起步（[library-ui.md](/v2/library-ui)）；这些组件只是朴素的基础构件。

## 6. 转场

每个转场都接受 `from` 与 `to`（两个镜头作为节点）、`start`、`dur`，并在转场之外渲染正确的那个。
- **`<Iris x y shape="circle" | "rounded" | svgPath ring>`** 下一镜在一个长大的形状里打开（log 空间）。任何画在 100 x 100 方框里的 SVG 路径都可以作形状，以 (x, y) 为中心：`shape={squirclePath(100)}` 打开一个应用图标的方圆角，标识自己的路径打开标识（`ring` 只沿圆圈画一圈）。
- **`<Tiles cols rows order="diagonal" | "center" | "random" | "left" color>`** 瓦片从旧镜头扫向新镜头。
- **`<Pixelate max>`** 马赛克化加重，在峰值处切换，再解出（满帧转场：它的滤镜在小的裁切元素上不生效）。**`<Push dir smear>`** 两个镜头作为一条整带移动。
- **`<ZoomThrough x y depth>`** 飞进一个点直到它充满画幅，然后下一镜从轻微放大处落定。
- **`<TileFlip front back w h start cols rows wave bg>`** 一个物件逐瓦片翻成另一个（从草图翻成真实的卡片）。
- **`<Flood from={{ x, y, w, h, r }} start dur color under to>`** 一个衔接，从一个物件自己的方框（一个按钮、一张卡）里长出来，直到充满画幅；`to`（下一镜）出现在它内部（`reveal` 以完全不透明显示它，像一扇窗打开）；`source` 让那个物件（一个 URL、一个标签）在泛洪时保持在上面可读。一部影片至多一次泛洪，只在故事改变地点时用，且只在它盖满整帧时用（[film-grammar.md](/v2/film-grammar#ground-changes)）。
  `gather` 把它倒着放：地面排进方框并变成那个物件（一个芯片、一个按钮、一块瓦片；把该物件画在 `under` 的同一个方框里），同时揭开 `under`。
- `<Flash>` 已弃用（[第 11 节](#11-deprecated#11-deprecated)）：绝不用闪光遮住一次剪辑。素材库的转场优先（[library-turns.md](/v2/library-turns)）；最强的手搓转场携带着场景自己的主体（变成下一块屏幕的卡片、摄影机扎进去的手机）：见 [turns.md](/v2/motion-turns)。

## 6b. 图像（`imagery.tsx`）

- **`<Photo src w h grade={{ dark, light, look }} develop zoom panX panY start dur radius position>`**：盖满自己方框的图片，统一调进影片的单一观感（`look` 是每张图片共用的 CSS filter）；`develop`（0..1）把它从调色后的双色调交叉淡化到真实颜色，如同找来或生成的图片到货的样子；它缓慢漂移（`zoom`、`panX/Y`）。
- **`<TextWindow text src reveal zoom position panX panY style>`**：字母作为通向图片的窗口（厚重字族、大字号）。
- **`<Compare before after split w h line handle labels dividerLabel dividerLabelY dividerLabelStyle>`**：前后对比，`split`（0..1）处有一道分隔线；`dividerLabel` 骑在分隔线上（线上放一个节点，或分隔线两侧放 `['1998', '2024']`），位置在高度的 `dividerLabelY` 处（默认 0.86）。
- **`<Selection x y w h start dur color label labelStyle labelAt handles>`**：一个带角部手柄的方框，围着产品找到的东西自己画出来；`labelAt` 可取 `top-left`（默认）、`top`、`bottom-left`、`bottom` 或 `inside`；`handles="soft"` 是浅填充、细线条的圆手柄（`"none"`：只有方框）。
- 图片放在 `public/` 里（`img/...`）：用户给的，或获授权并登记过的（`assets.mjs`，见 [assets.md](/v2/assets)）。

## 6c. 3D 里的主角物件（`gl.tsx`）

**`<GLView id build draw state width height ss>`** 用一个共享的 WebGL 渲染器把一个 three.js 世界（一个环、一台设备、一个玻璃实体）画进每个视图自己的画布，这样 36 帧印样永远不会用光 WebGL 上下文（每个视图一个 `<ThreeCanvas>` 会）。`build(renderer)` 造一次场景；`draw(world, state, renderer)` 为一帧摆出姿势；`state` 保持为一个小的普通对象。
**`softStudio(renderer, scene, { intensity, exposure, floorY, shadowSize, shadowOpacity, tint, background, toneMapping })`** 新 3D 的默认灯光：一个大的柔和影棚（经 PMREM 的 RoomEnvironment）、ACES 色调映射（`toneMapping: 'aces'`，默认；它会把饱和色压灰，所以当物件承载品牌强调色时用 `'neutral'`，它保住强调色的色相与强度；`'none'` 是线性的；渲染器是共享的，所以两个不同的世界要在各自的 `draw` 里设 `r.toneMapping`），以及 `floorY` 处地板平面上一道烘焙的柔和接触阴影（返回 `{ env, plane, shadow(x, z, size, opacity) }`：把它移到物件下方，物件升起时把它淡出）。哑光、黏土与缎面质感最好读（`MeshPhysicalMaterial` roughness 0.35-0.7，加一点 clearcoat）。
**`glRoundedBox(w, h, d, radius, segments)`** 圆角方框几何体：真正的倒角实体，CSS `Box` 只是形似。
**`studioEnvironment(renderer, accent)`** 更早的那种硬条形灯的深色影棚，为已有影片保留：它在黑色外壳上给出硬条纹，一副廉价 3D 的样子；不要用它开新影片。
玻璃用 `MeshPhysicalMaterial` 上的 `transmission`；任何要透过玻璃显示的东西（一道光束、一个辉光精灵）都需要 `depthTest: false`，否则玻璃读起来是不透明的。GL 帧在 CPU 上渲染很慢：`ss` 保持 1-1.25，并把最终版拆成短片分别渲染。
**`glRay(scene, color, { width, opacity, through })`** 一道光：一条面向镜头的缎带，带柔软炽热的核心与光晕（圆管会露出硬边）。在 `build` 里加它；在 `draw` 里调 `ray.place(from, to, camera, strength)`，并让 `to` 生长来发射它（`through: true` 让它出现在玻璃内部）。
**`orbitCamera({ yaw, pitch, dist, tx, ty }, aspect, fov)`** 轨道上的一台摄影机，纯函数，所以 `draw` 与 DOM 为同一帧摆出同一台摄影机。**`glPoint(camera, [x, y, z], width, height)`** 一个 3D 点落在帧内何处（px）：把一个标签、一个数字或一行文字钉到物件上的某一点。
用环境光给它打光，绝不平打；从它内部扎穿过去（同一物件构成的隧道），把它立成一条线或一个转盘：物件承载影片。

## 7. 标识与图标

- **`<Brand name="gmail" size on="light" | "dark" color="brand" | "white" | "black" file>`**：一家公司的标识，默认取 `public/logos/` 里真实的全彩文件（工具包自带最常用的那些；`src/logos.ts` 能按标识的任一名字找到它）。`on="dark"`（或 `color="white"`）取以黑色绘制的标识的白色版本（GitHub、Notion、X、Vercel）；全彩标识绝不重新着色。`file` 手工指定一个官方文件（一个字标）。没有对应文件的名字回退到 Simple Icons 的单色字形（按地面取黑或白，否则取品牌的 hex）。缺标识时：`node scripts/logos.mjs get <name...>`，然后用同样的 `<Brand name>`；`logos.mjs verify` 列出剩下还在回退的。
- **`brandHex(name)`** 品牌颜色（用于辉光，绝不用作底板）。**`<BrandTile name size bg radius shadow>`**：标识按它应用图标的样子呈现：本身就是底板的标识（Jira、Trello、Stripe）填满底板，其余的放在白色底板上（`bg`，默认白色）；绝不用产品没有的彩色底板。**`logoFor(name)`** 标识的目录条目，或 null。
- **`<AppIcon size colors={[top, bottom]} glyph gloss depth rim>`**：一枚精心制作的应用图标：真正的方圆角（`squirclePath(s)`）、一段在 OKLab 里混合的双档渐变、一道柔和的顶部高光（`gloss` 0-1，默认 0.6）、一条顶部受光、下部变暗的 1 px 边框（`rim`）、一道以底板自身色相着色的分层投影（`depth` 0-1），以及居中的字形（`glyph={<Icon name="Mic" size={size * 0.46} color="#fff" />}`、一个标识，或手绘的 SVG）。以 96 px 或更大显示；两个颜色保持只差一档（同一色相的一浅一深），绝不用两个色相。
- **`<Icon name="Calendar" size color stroke>`**：来自 Lucide（lucide.dev/icons）的界面字形，按组件名取用。

## 8. 声音

- **`<Cues cues={[{ at, src, leadMs, volume, rate, maxS }]}>`**：每个音效提前 `leadMs` 起播，让它的起音（对 whoosh 与 swell 而言是峰值）恰好落在帧 `at` 上。铺开 `src/sfx.ts` 的条目：`{ at: T.press, ...sfx['mixkit-3124'], volume: 0.5 }`。
  **`<Sfx at src leadMs volume>`** 是单独的一个这样的提示（`sfx.mjs` help 里点名的那种）。
- **`db(-6)`** dB 转增益；**`beats(bpm, offsetFrame)`** 一张节拍网格（`.at(n)`、`.bar(n)`、`.snap(f)`、`.half(f)`）。
- **`<Music src startFrom volume fadeIn fadeOut duck breaths breathLen enterAt endAt>`**：配乐床（`endAt`：到这一帧它已淡出完毕，让标识之下的最后一拍保持无声）。`startFrom`（秒）跳过前奏，`enterAt`（帧）让它晚点进入（曲目在该帧从 `startFrom` 处开始播放：为了让曲目的节拍留在影片的网格上，节拍网格从 `enterAt` 起算），`duck` 在 hit 之下把它压低，`breaths` 在 hit 前 `breathLen` 帧把它切掉。

## 9. 字体

`fonts.inter`（带光学字号的 Inter，大字号的行以它的 display 切片渲染：陈述与 UI 的默认声腔）、`fonts.geist`（更紧凑的技术无衬线，供开发者品牌，进而供整部影片的声腔）、`fonts.mono`（Geist Mono：只用于代码与数据）、`fonts.serif`（Newsreader，带斜体与光学字号：只给以衬线为声腔的品牌，或字标）、`fonts.hand`（Caveat：只作为产品内的草图或便签）。全部本地。各自何时可用，以及字号、字重与字距：见 [type.md](/v2/type)。要加一个字族，`npm install @fontsource/<name>` 并在 `src/kit/fonts.ts` 里 import；品牌字体则把 woff2 放进 `public/fonts`，配合 `staticFile` 使用 `@font-face`。

## 10. 项目结构与脚本

```
src/films/main/Film.tsx   the film (timeline T + sections)      src/films.ts    registers films (id, component, duration, fps, size)
src/kit/                  the kit                                src/Sheet.tsx   the 36-frame storyboard composition
src/sfx.ts                fetched sounds (generated)             public/         sfx/, music/, logos/, images (never commit audio)
scripts/frames.mjs        sheet | still | render | final | audio | mux | strip | joins | check | motion | library   (mux without audio
                          joins muted parts silent; joins: every join at real size, 2 frames before its move to 4 after; check --format launch |
                          loop | sting, --silent; motion <file.mp4> [--range a-b] [--cuts f,..] [--json]: every frame's change as a
                          chart with pops, dead stops, hard starts, stepping, still stretches and tails)
src/kit/library/          the motion library: a folder a category (type, turns, fx, camera, ui, hosts, objects, grounds,
                          designs), one file a piece; catalog/<category>.ts lists each category's pieces (frames.mjs
                          library [words] [--category --purpose --subject --mood] [--json] | --show <Name> |
                          --strip <Name>)
src/films/library/        the motion library's reels, one a category (--film library-type | library-turns | library-fx |
                          library-camera | library-ui | library-hosts | library-objects | library-grounds |
                          library-designs), each a list of segments
scripts/library-docs.mjs  writes the library's section tables from the catalogue; --check: docs, exports, catalogue and
                          reel segments agree
scripts/library-props.mjs --props <Name>: a piece's props from its types (frames.mjs library --show prints them);
                          --check: every prop a usage line in the library's docs names exists on the piece
scripts/sfx.mjs           roles | list | get | pick | shortlist | music | analyze | fit | credits   (music/analyze/fit decode audio: light, seconds)
scripts/logos.mjs         search | get | list | check | verify   scripts/new-film.mjs  start a project
```

**影片为脚本导出的东西**（`src/films/main/Film.tsx` 里、`T` 之外）：
- `export const JOINS = [{ at: T.turn, len: 14 }, { at: T.dive, len: 20 }];` 每个衔接记为它那次动作的首帧与长度（或 `{ at, to }`）。没给 `--at` 时（`--at 120+14,245+20`）`frames.mjs joins` 会读它，并导出从动作前 2 帧到后 4 帧的每一帧；裸数字仍指围绕它的九帧，命令会列出这些衔接。用纯数字，或由纯数字与算术组成的 `T` 的字段；来自导入的辅助件（如节拍网格）的值读不出来：把数字写出来，或传 `--at`。
- 组合字标的首帧：`T` 里的 `lockup`（`T.lockup`），或 `export const LOCKUP = 1210;`（两者都在时 LOCKUP 优先）。`frames.mjs check` 从那一帧起测量"结尾是否静止"，所以在主张之前一张驻留的兑现画面算作停留（由节奏线判定），不算结尾；两者都没有时，结尾仍是最后一帧之前的静止段，与从前一样。`--lockup <s>` 仍设定主体测量把结尾的多少留出来。

## 11. 已弃用

保留它们是为了旧影片还能编译；新影片绝不用。每一件都是被永不清单淘汰的。

| 已弃用 | 原因 | 改用 |
|---|---|---|
| `shake()`（`camera.tsx`） | 屏幕抖动会被读作错误，落定时刻的小抖动也不例外 | 物件自己的落定（用 `approach` 从 1.2 缩到 1，半衰期 4-5 f），或落在物件上用 `ChromaHit` |
| `<Flash>`（`turns.tsx`） | 一道闪光把剪辑藏起来，而不是造就它 | 让主体穿过剪辑点的转场：`DotReveal`、`GrowIris`、`DiveInto`、`WindowOpen`（[library-turns.md](/v2/library-turns)） |
| `<Aura>`（以及用作地面的 `<Field>`，`world.tsx`） | 发白的漂移渐变色场显得廉价 | 世界颜色下的平色 `<Ground>`；纵深来自物件、光与图片 |
| `<Typing burst>`（`type.tsx`） | 一行的剩余部分一次落下会毁掉打字 | 一路可信到结尾的节奏：把前缀显示为已敲出、只敲剩余部分，或缩短整句 |
