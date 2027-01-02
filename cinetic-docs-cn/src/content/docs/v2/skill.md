---
title: "cinetic"
---

---
name: cinetic
description: 使用 Cinetic Remotion 工具包执导、动画化、配乐并复盘影片。适用于已有的 Cinetic 项目、React 或 Remotion 影片需求，以及明确要求 Cinetic 2 动效库、frames.mjs、其脚手架工具或任一示例的场合。
license: MIT
compatibility: Node 22+、ffmpeg 6+、Chromium（Remotion 会自行下载 headless shell）。Remotion 4。安装后可离线工作，只有获取音效、配乐与标识时需要联网。
---

# cinetic

使用 `kit/` 里的 Remotion 工具包，执导一部原创产品影片。使用真实产品的界面与获准使用的素材。在 45 秒内展示若干相互衔接的能力，以及它们在同一个项目上产生的效果。让产品在前两秒内就能被认出来。单功能简报则按用户要求的精细程度来写。

拍新影片时，本指南优先于更早的示例与风格卡片。全片使用无衬线字体，包括 UI 标签、代码与数字。优先使用产品实际使用的字族。标识保持原样。只在确实有用时，才用一行居中、常规或中等字重、留白充足的短文案。除非用户明确要求，不用厚重的展示字体、超大数字、堆叠口号、靠左的长标题、衬线体或手写体。去掉装饰性道具、重复的文字处理与立体挤出或镜像的字母。简短的特效只留给真实内容、一次操作或通向其结果的转场。

## 优秀影片长什么样

用下面九条衡量每一部影片。

1. **一个连贯的故事**。展示输入、若干有用的变化与一个结果。让可辨识的细节跨越各个工具保留下来。一个早期的产品操作，往往比一行大标题更能确立目标（[故事](/v2/film-grammar#story)）。
2. **节奏与递进**。每 0.8-2.2 秒出现一个新的节拍；先把一件事呈现出来，让它停留到能被读懂、并以匠心设计，然后是第二件，再以指数级增加。每个操作都要展示之前、之中与之后（一次滚动走到某一行并把它挑出来；一次按压得到目标的回应）。可供阅读的停留仍要保持运动（一次漂移、一次推进、一次呼吸）；无可阅读内容的停留是缺陷，快到跟不上的节拍同样是缺陷（[节奏](/v2/film-grammar#4-rhythm)、[动作](/v2/film-grammar#action-and-escalation)）。
3. **一个世界**。一套色板、一种字体气质、一种材质、一个纹理家族、一个标志性母题（[worlds.md](/v2/worlds)）。用户提供的品牌优先。地面、颜色模式与强调色只在故事改变地点或状态时才变，且整帧同时变化；一部影片也可以始终停留在同一个地面上。
4. **引导视线**。在尺度、纵深或位置变化时，保住一个可见的参考点。把一次精确的硬切与运动处理放在一起比较。保留能让新状态更清晰的东西（[衔接](/v2/film-grammar#joins)）。
5. **始终运动，且平滑**。屏幕上没有任何东西会完全静止，也没有什么会戛然而止：每一次落定都有长长的余韵，每一次停留都有缓慢的闲置运动（`live`、`drift`）。曲线是指数型的：入场快速到达、久久安顿，从静止出发的动作两端缓入缓出，缩放按恒定比率推进（`logScale`），连续两个移动相遇时不出现棱角。不用线性斜坡，不用阶梯式位移，不用单帧突现，数据上不过冲；连续 15 帧静止或 15% 画面静止时，`check` 判为不合格（[限值](/v2/film-grammar#stay-in-motion)）。运动逐帧评判，绝不在一张缩略印样上评判（[平滑运动](/v2/motion-entrances#smooth-motion)）。
6. **文字服务于结果**。在 1080p 下为新构图的文案尝试 50–78 px、字重 400–550、单行居中并留 10% 的水平边距。贴合真实的字形轮廓。原生控件保持自身的字重、间距与相对大小。通过移动镜头让重要控件变得可读。参见 [type.md](/v2/type)。
7. **真实产品，高级质感**。真正去使用它的 UI，并按已上线产品的标准设计：它的应用语境、真实的名称与数据、各种状态、小图标、均匀的内边距、容器内部不被裁切、一个精心制作的指针（从[库的 UI](/v2/library-ui)起步）。其他公司以真实的、当下的、全彩的标识（`<Brand>`）出现，或以其真实界面的忠实、细致的重建出现（[宿主](/v2/library-hosts)）；图形元素用真实图标（`<Icon>`）。绝不用粗糙的假模型冒充人们熟悉的产品，绝不用 emoji 当标识，绝不用 lorem ipsum。
8. **一次只做一件事，且在一个被设计过的世界里**。一个镜头只有一个主体、一件要读的东西；界面一次只呈现一个组件，大到在手机上也能读清，分步骤构建，绝不同时铺开一块密集的屏幕。世界用代码设计（地面、产品的表面、物体、光）；照片只在用户给了、或它就是产品内容并通过门槛时才用（[图像](/v2/motion-imagery#house-rules)）。文字直接落在地面上；卡片或底板只在它是真实界面时出现。焦点线与每条边缘保持 8% 的距离（[一次一件事](/v2/film-grammar#one-thing-at-a-time)）。
9. **声音与画面一同设计**。一条获授权的配乐床随第一个想法进入；少量、干、安静的录音音效，其起音落在视觉事件上；绝不用铃铛、风铃、玻璃、硬币或叮咚声，不用脚步声表达 UI 冲击，不在转场处用 whoosh；结尾不加音效，只有音乐（[sound-design.md](/v2/sound-design)）。

每部影片读一遍 [taste.md](/v2/taste)：永不清单、露怯痕迹、评分细则与打磨循环。

## 默认流程

发布影片默认 30-45 秒，也可以做到 60 秒；只有用户要求或格式本身更短时才更短（预告片、更新片、快闪片：时长见 [formats.md](/v2/formats)）。按顺序执行以下步骤；不要跳过故事或分镜。

**1. 项目**。`node <skill>/kit/scripts/new-film.mjs <folder> --name "<Product>"` 会创建一个带工具包的 Remotion 项目，`src/films/main/Film.tsx` 里有一部空白影片，并附带各脚本。从这时起都在该文件夹内工作。

**2. 创作简报**（写 `BRIEF.md`，10 行）。用一句话说清产品；它为谁而做；影片许下的唯一承诺；产品*做什么*，即输入 -> 输出；值得各占一个节拍的 3-5 个功能；格式（发布、功能、更新、循环、快闪、预告、说明、品牌影片）；品牌（标识、颜色、字体、截图、URL），若用户未给出则由你虚构（说明它的颜色、它的面貌，以及强调色色相的来源；[色板规则](/v2/worlds#palette-rules-all-worlds)）；图片只在用户给了、或产品内容本身就是图片时使用。真实的名称、数字与集成信息都取自用户给你的材料。把用户写下的每个形容词（“大胆”、“温暖”、“以文字为主”）列出来，并说明它在字重、字号、节奏、颜色、画面与声音上分别变成什么（[type.md](/v2/type#4-weight)）。

**3. 故事**（`BEATS.md` 的第一个板块）。识别人物、目标、输入、完整产品概览中四到七个相互衔接的操作，以及被改变的结果。为每个操作检查之前、衔接与第一个回应。把大部分时间花在真实产品及其产出上。让最好的画面在静音时也有意义。参见 [故事](/v2/film-grammar#story) 与 [幕](/v2/film-grammar#1-lengths-and-acts)。

**4. 概念**（写在故事之下）。选定讲述这个故事的形态，从[菜单](/v2/film-grammar#concepts)里选（十六种：一件事从开始做到结束、一件产物经历多个动词、前后对比、一天、数字、一句话……）。格式只允许其中一部分（[formats.md](/v2/formats)）。按开场、中段与最后一帧权衡三个候选；任何需要简报之外素材的概念一律否掉。绝不用你刚读过的成品示例的概念。写 `Concept: <name>, because <story fact>; rejected: <a>, <b>`。

**5. 手法，然后节拍**（`BEATS.md` 的其余部分）。找到签名式母题：一个取自故事与产品的对象、名称或品牌的母题，用它开场、在衔接处回归并收尾。写一个 **Devices** 板块：开场、文字处理、每个衔接及其类别、奇观、集成形态、结尾，每项都指出其背后的[库](/v2/library#pick-by-job)组件，按用途挑选（或说明为何都不合适；`check` 会统计它们），否则按故事所需从[菜单](/v2/film-grammar#devices)中取。设计过的动作承载影片，每 3-4 秒一个（15 秒的影片四个，30 秒八个；[高密度动作](/v2/film-grammar#strong-moves-often)）；同一种入场不超过两次。然后每个节拍一行（[结构](/v2/film-grammar#structures)）：帧区间、构图标签、观众看到什么、什么在动、怎么动、如何衔接下一个节拍、声音。节拍的长度由它的动作决定，不设上限。点名海报帧。

**6. 世界**。从 [worlds.md](/v2/worlds) 中选一个世界（或从品牌推导）。把它的 token 写在影片顶部：地面、墨迹、强调色、宣言字体及其字号（[type.md](/v2/type)）、UI 主题（`lightUI` / `darkUI` 随品牌铺开）、圆角、光的方向、纹理家族。

**7. 构建**。把影片写成一个时间线对象 `T`（每个场景与声音提示都从它读帧）加上每个区块一个组件。转场、文字动作与 UI 组件都从库里取（`frames.mjs library` 按用途、主题与情绪查找；[按用途挑选](/v2/library#pick-by-job)），然后加以改造；[kit.md](/v2/kit) 是 API 参考，[type.md](/v2/type) 覆盖屏幕上的每个词，动效参考则收录了库里没有的配方：[文字](/v2/motion-text)、[入场](/v2/motion-entrances)、[退场](/v2/motion-exits)、[转场](/v2/motion-turns)、[镜头](/v2/motion-camera)、[卡片与 UI](/v2/motion-cards-ui)、[图像](/v2/motion-imagery)、[特效](/v2/motion-effects)。先构建海报帧，再逐个区块推进：渲染它的印样、查看，然后下一个。让区块相互重叠。想按效果找动作时，检索 [INDEX.md](/v2/index)。

**8. 看它**（每个区块之后，以及在你宣称任何东西可用之前）。先做类型检查（`npx tsc --noEmit`；若项目共用另一个文件夹的 `node_modules`，用 `node <that folder>/node_modules/typescript/bin/tsc --noEmit -p .`）。每条命令能看什么：[rendering.md](/v2/rendering#the-loop)。
- `node scripts/frames.mjs sheet`（36 帧合成一张静帧图；`--safe` 勾出 8% 边距），以及 `node scripts/frames.mjs sheet --frames 120,126,132,...` 看某一个瞬间。
- `node scripts/frames.mjs still --frame N --full` 用于任何带 UI 文字或标签的节拍：把词读出来。
- `node scripts/frames.mjs render`（半尺寸预览），然后 `node scripts/frames.mjs strip out/main-preview.mp4 --at 4.2`，在连续帧上判断运动与动作。
- `node scripts/frames.mjs joins` 以真实尺寸导出每个衔接（影片的 `JOINS`，每项 `{ at, len }`：动作的首帧与长度）中该动作的每一帧：在最终版之前、以及每次涉及衔接的修复之后，逐格查看；只有衔接图干净，修复才算关闭（`--file out/main.mp4`：从最终版切出）。
- `node scripts/frames.mjs motion out/main-preview.mp4` 逐帧测量突现、死停、硬启动、阶梯感与静止；`check out/main-preview.mp4` 测量节奏、停留、空帧、拥挤与结尾，并打印需要修复的内容（`--format loop` 或 `--format sting` 对应这两种格式）；它的 `air` 数字仅供参考。
把[衔接测试](/v2/film-grammar#the-join-test)写进 `BEATS.md`，并修复每一个未通过的衔接。Bug 会挡住最终版：每个带文字或 UI 的节拍都要有全尺寸静帧，每个衔接都要有衔接图；修复每一处被裁切的文字、重叠、叠印、空板、单帧突现与被裁掉的数字；没有任何修复行可以以“已接受”关闭（[打磨循环](/v2/taste#5-the-polish-loop)）。按 [taste.md](/v2/taste) 的评分细则打分（20 分制；裁切与衔接只在衔接图和全尺寸静帧上看，绝不在缩略印样上看；一个未解决的 Bug 把影片封顶在 14 分）；达到 17 分或以上就进入第 9 步。

**9. 打磨**（必做）。第一版剪辑从来不是成品。先做至少两轮运动打磨（[运动打磨](/v2/taste#the-motion-pass)）：每个衔接与入场都以连续帧查看并测量，反复重做直到平滑而令人满足；“通过检查”不是停下来的理由。然后做至少两轮[打磨循环](/v2/taste#5-the-polish-loop)：在 `BEATS.md` 里做至多十处真实修复，每处都复检；十项努力标记勾掉八项。

**10. 声音**。`node scripts/sfx.mjs roles`，然后 `list <role>` 与 `get <id> ...` 把经过甄选、获授权的录音取入 `public/sfx` 并写出 `src/sfx.ts`；用 `<Cues>` 把它们放在与画面相同的 `T` 帧上。配乐：为这部影片的世界挑选一条获授权的曲目，绝不复用成品示例里的那一首（[assets.md](/v2/assets#6-music)；`sfx.mjs shortlist --mood "<its world>"`），用 `sfx.mjs music` 取回，然后 `sfx.mjs fit <file> --hit <frame> --len <frames>` 会给出一个起点：让影片的主 hit 落在音乐扬起的一个节拍上（若配乐床进入较晚，用 `<Music enterAt>` 的帧配合 `--enter <frame>`）。在大 hit 之下把音乐压低，让它随片尾定版卡自然散去。

**11. 最终版**。`node scripts/frames.mjs final` 渲染画面与声音并设定响度。长影片（或每个任务有时间限制时）分别渲染无声部分，再 mux 合成（[rendering.md](/v2/rendering)）。用 `node scripts/sfx.mjs credits` 写出 `CREDITS.md`，加上用到的标识与图片（`public/logos/logos.json`）。交付 mp4、缩略印样、`BRIEF.md`、`BEATS.md`（故事、手法、节拍、衔接测试、打磨清单）、`CREDITS.md`。

一次只跑一个渲染，迭代期间用半尺寸预览；GPU 不稳定时设置 `CINETIC_GL=swangle`（[rendering.md](/v2/rendering)）。

## 工具包一览

从 `src/kit` 导入一切（`import { Words, Camera, ease, at } from '../../kit'`）。完整 API：[kit.md](/v2/kit)。

| 需求 | 用法 |
|---|---|
| 库（首选） | 现成的文字动作、转场、特效、镜头运动、产品 UI、宿主屏幕、物体与标识、地面与设计预设：用 `frames.mjs library --category turn --purpose join` 查找（还有 `--subject`、`--mood`），用 `library --strip <Name>` 预览；每个类别一条样片卷（`--film library-turns`、`library-fx` 等）：[library.md](/v2/library) |
| 时序 | `at(frame, start, dur, ease.out)` -> 0..1、`mix(p, a, b)`、`springAt(frame, fps, start, springs.card)`、`stagger(i)`、退场用 `accel()`、停留用 `creep()`、关键帧用 `keys()`、缩放用 `logScale()` |
| 曲线 | `approach`（到达）、`settle`（从静止出发）、`ease.expoIn`（离开）、`chain`、`follow`、`live`（停留）、`logMix`（缩放） |
| 文字 | `<Words text arrive="rise\|blur\|scale\|drop\|slide\|flip\|cut" by="word\|char\|line" born accent leaveAt times>`、`<Build words times>`（追加，整行带滑动重新居中）、`<Swap items>`、`<SlotLine>`、`useGlyphBox()`、`<Typing>`（可信的打字速度）、`<Scramble>`、`<Odometer>`（利落的数字）、`<Marker>`、`<Output>`（让结果在上下文中保持可读） |
| 镜头 | `<Camera keys={[{f, x, y, zoom, rx, ry, rz}]}>`（一个 3D 舞台）、`<At x y z rx ry>` 把物体放进舞台、`fillZoom()`、`drift()` |
| 世界 | `<Ground>`（默认是平的）、`<GridLines>`、`<CornerMarks>`、`<Box bevel material>`（一个 CSS 3D 块）、`<DepthStack>`、`<Defocus>`（形状的景深）、`softShadow()`、`<Beam>` / `<Pool>`、`<GlassPanel>`、`<Glow>`、`<Sheen>`、`<Grain>`（只用于照片） |
| 产品 UI | `<Card>`、`<Window>`、`<InputBar>`、`<Bubble>`、`<ChatStack>`、`<Thinking>`、`<Row>`、`<Chip>`、`<Toast>`、`<Terminal>`、`<Relay>` + `<PartnerSurface>`、`<Progress>`、`<Spinner>`、`<StatePill>`、`<Wall>`、`<Button pressAt>`、`<Avatar>`、`<Cursor keys clicks exitAt>`、`focusStyles()`、`useArrive()` |
| 3D 物体 | `<GLView build draw state>`（three.js 跑在一个共享渲染器上）、`softStudio()`（柔和影棚光，默认） |
| 图像 | `<Photo grade develop>`（所有图片统一一种观感）、`<TextWindow>`（字母作为通向图片的窗口）、`<Compare>`（前后对比）、`<Selection>` |
| 转场 | `<Iris>`、`<Push>`、`<Pixelate>`、`<Tiles>`、`<ZoomThrough>`、`<Flood>`（一部影片至多一次，覆盖整帧）；库里的转场优先 |
| 标识 | `<Brand name="github">`（真实的全彩标识）、`<BrandTile>`、`<AppIcon>`（有纵深的图标块）、`<Icon name="Calendar">`（Lucide） |
| 声音 | `<Cues cues={[{ at, ...sfx['mixkit-3124'], volume }]}>`、`<Music src startFrom enterAt duck breaths>`、`db()`、`beats(bpm)` |

**成品示例**。`kit/src/films/brief`、`forge`、`fieldnote`、`lumen` 与 `inkwell` 早于今天的规则：读它们只为看工具包如何接线（一个 `T`、`Cues` 放在它的帧上；`brief` 的指针、`forge` 扎进一张脸、`fieldnote` 的字母作窗口、`lumen` 的 3D 棱镜）。绝不要采用它们的打字爆发、`shake`、`Flash`、用 `left`/`top` 驱动的动作、重复入场、硬切或图片；绝不要照抄它们的内容、顺序、色板、标识或组合字标。

## 硬性规则

每条规则的细节与数值都在链接的章节里；该规则适用时就去读它。

- **绝不**出现：屏幕抖动、屏幕闪光、上升同时淡出的文字、先拉开字距再收回的宽字距字母、每句陈述都带句号或带动画的句号、打字爆发、拖影或滚到一半的数字、黯淡的渐变地面、默认使用的手写字体、快到跟不上的节拍、重复超过两次的动作、没有含义的颜色（[永不清单](/v2/taste#never)）。
- **绝不用线性运动**（循环的恒定周期除外），绝不用交叉淡化或场景之间的空帧，绝不让停留彻底死掉（[保持运动](/v2/film-grammar#stay-in-motion)）。
- **第 0 帧绝不空白，且已经在动**；绝不用静态片头卡（[开场](/v2/film-grammar#openings)）。
- **最终版之前先做衔接测试**：每个衔接都列出它承载的东西；没有承载意味着在节拍上硬切；切换的瞬间整帧被覆盖；地面、模式或强调色的每次改变都要有故事上的理由（[衔接测试](/v2/film-grammar#the-join-test)）。
- **让帧面变化**。给 `BEATS.md` 的每一行打上构图标签；相邻两行不得共用同一个。一部影片一次尺度跳变；每部展示 UI 的影片都要有一个微距瞬间（[构图](/v2/film-grammar#compositions)）。
- **结尾遵循格式**（[formats.md](/v2/formats)、[组合字标](/v2/film-grammar#lockups)）。发布影片与功能影片里，组合字标至多持续 2.5 秒，并从画面上的一个物体中生长出来；宣言与组合字标合计至多占影片的五分之一；宣言获得它的阅读时间（词数 / 3 + 0.5 秒）。绝不用静态标识卡，绝不淡出到空白，绝不在结尾加音效。
- **一件产物，多个场所，绝不做两个互不相关的演示**。故事需要时，影片可以让一个任务贯穿多个真实场所；毫无事件发生的标识巡礼至多占影片的 15%（[集成](/v2/film-grammar#integrations)）。
- **一帧值得留住的画面**：海报帧，在 `BEATS.md` 里点名、最先构建，一张精心制作的画面（[规划](/v2/film-grammar#7-planning-discipline)）。
- **一个奇观节拍**，出现在 15 秒及以上的影片里，1.5-2.5 秒，且可读：标签不小于 28 px，端点至多约 16 个（[奇观](/v2/film-grammar#spectacle)）。
- **结果要停留到被读完**，停留期间带着闲置生命，然后变成下一个对象；绝不做无可阅读的停留（[停留](/v2/film-grammar#46-holds-that-are-read)）。
- **镜头走向事件**并有所表演：推向打字的过程、跟随操作者、随计数增长而拉远（[camera.md](/v2/motion-camera#house-rules)）。
- **以有用的尺度展示结果**。让关键细节在手机尺寸下依然可见。在概念要求之处打上 `output-big` 标签（[构图](/v2/film-grammar#compositions)）。
- **保护文字**。对产品细节使用特写。让短的编辑性文案稳妥地留在帧内（[type.md](/v2/type#7-centred-one-line-at-a-time)）。
- **UI 高级且细节充分**，平放或倾斜不超过 12°，处于它的应用语境中，关键区域做到像素级真实；在手机上是触摸，绝不是光标（[cards-ui.md](/v2/motion-cards-ui#house-rules)、[library-ui.md](/v2/library-ui)）。
- **光、材质与纵深**：每个节拍里两个平面以不同速率移动、一个统一的光方向、柔和圆润的 3D、一个纹理家族；产品落在受光的表面上，开场的场所会回归（[纵深](/v2/worlds#depth-and-the-world-all-worlds)）。
- **干净的地面**：要么是干净的纯色，要么是大胆而设计过的场景（图片只在越过图片门槛后使用）；不加暗角，纯色地面上不加颗粒，绝不用调暗的 UI 当地面，绝不用模糊的图片（[色板规则](/v2/worlds#palette-rules-all-worlds) 8）。
- **不要多余的卡片**：绝不用底板或药丸让文字压在图片上可读，绝不用底板承载组合字标；卡片要么是真实界面，要么删掉（[cards-ui.md](/v2/motion-cards-ui#house-rules)）。
- **干净的文字**：不要眉题或引导小字，不要大写等宽标签，不要全大写或标题式大小写，不要 800-900 字重，全片无衬线（[type.md](/v2/type#11-no-eyebrows-no-kickers)）。
- **只用真实标识**；产品自己的标识有想法，绝不是两三个原始矩形（[组合字标](/v2/film-grammar#lockups)、[标识](/v2/motion-entrances#57-real-third-party-logos)）。
- **不用生成图片，不用图库壁纸**；声音须获授权，图片只在越过门槛后使用；每个外部文件都列在 `CREDITS.md` 里（[图片门槛](/v2/motion-imagery#house-rules) 9）。
- **自创色板**：不用紫色，不用绿色，不用紫到蓝的渐变；强调色的色相来自产品自己的对象（三个候选写进 `BRIEF.md`），且至多覆盖十分之一帧面；浅色地面从 #FFFFFF 到 #F4F5F7，深色地面用强调色色相的深色调（[色板规则](/v2/worlds#palette-rules-all-worlds)）。
- **可读性**。新文案以 7:1 对比度为目标，重要 UI 至少 4.5:1。把每个控件与真实产品及最小观看尺寸对照检查（[type.md](/v2/type#2-size-by-word-count)）。
- **尊重简报的事实**。绝不虚构客户标识、证言或当作真实呈现的数字；用用户的数据，或明显虚构的演示数据。

## 当需求不同时

- **其他格式**（循环影片、标识快闪、说明影片、竖屏预告、功能更新、品牌影片、系列开场）：先读 [formats.md](/v2/formats)。它给出时长、区块、合适的概念，以及与发布影片的差异；格式决定结尾。
- **竖屏或方形**。在新轴向上重新构图产品，并把必要的文案缩短为一行。为上下方的平台控件留出空间。在 `src/films.ts` 里给出影片尺寸（`width: 1080, height: 1920`）；印样与 `check` 会随之适配。`fillZoom` 与 `diveZoom` 把帧尺寸作为最后的参数，`toScreen` 则用 `{ frameW, frameH }`。
- **评析一部已有影片**：`frames.mjs check <video>` 得到测量值，`frames.mjs strip <video> --at ...` 看各个瞬间，然后按 [taste.md](/v2/taste) 打分。
