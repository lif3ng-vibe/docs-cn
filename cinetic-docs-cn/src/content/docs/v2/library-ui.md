---
title: "素材库：产品界面"
---

# 素材库：产品界面

**用途**： 正在运转的产品，按一款已上线产品的标准来设计：打字、发送、一张列表、一张卡片打开、一次状态变化、一次指针动作、同时发生的许多事、集成。优先考虑 `Pointer`（任何按压或拖拽）、`PromptAnswer`（一个智能助手被提问并作答）、`RowExpand`（一条列表项展开成它的详情）、`ActionMorph`（一个场景的那一次动作）与 `NoticePile`（它不断涌来）。不在本册：其他公司的真实界面（[hosts](/v2/library-hosts)）、`SendLaunch` 之外的按压接场（[turns](/v2/library-turns) 里的 `WindowOpen`、`GrowIris`）、产品的标志（[objects](/v2/library-objects)）。别处的近邻：`ActionMorph` 与 `MorphBox`（fx）及 `CollapsePill`（turn）相邻，`SelectFrame`、`HandleGather` 与 `CornerHunt`（fx）及 `CornerLine`（type）相邻；类别之内，`TaskRun` 与 `RowCool` 相邻；见 [library.md](/v2/library#near-neighbours-across-categories) 与 [展示产品运转](/v2/library#showing-the-product-at-work)。

一组成品动画，负责影片里产品界面的种种：层层堆起的通知、扇出兄弟卡的卡片、从图标里长出的横幅、展开成消息的收件箱行、列表漂到某一行的色板、在看板上被拖动的卡片、阶梯式列表、一次任务执行、变成自己进度条的按钮、发出并被回答的提示框、一段聊天往来、由指针驱动的设置卡片、以波纹填满的一周、落下的手机；涌向某一行后刹住的信息流、取得各自颜色的幽灵槽位、带着光脉冲进入面板的连接线、计数中的统计卡、带工具 tile 的集成胶囊、像老虎机滚轮一样滚动的芯片、便利贴标签、聚拢的手柄、变成光标的圆点、挂在摆动钟摆上的文件、挤出的光标、冷凝下来的进度日志、扫成文字的骨架条、飞入 bento 网格的瓦片、启动下一个窗口的发送动作、背景在其身后切换的手机，以及被颜色淹没又被吹散的卡片。像其他东西一样从工具包导入（`import { RowExpand, Pointer, lookLight } from '../../kit';`）。样片带 `library-ui` 带着名字播放每一件素材；渲染它就能看到它们动起来。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [NoticePile](#noticepile#noticepile) | build | 90 f | 一条通知独自落下、被按住，随后更多、越来越快，堆成一摞带纵深的通知堆；可以再折叠收回 | “它不断涌来”的节拍：订单、消息或注册越来越快地到来 |
| [CardFan](#cardfan#cardfan) | enter, exit | 80 f | 一张卡片收缩着落下，把兄弟卡从身后扇出，按住，再把它们折回，然后向上离开 | “它与其余部分相连”的节拍：一张卡片在兄弟卡之中亮相 |
| [BannerPop](#bannerpop#bannerpop) | enter | 54 f | 一条横幅从图标里长出，一枚徽标弹出，标题与正文逐词到来，一道光泽横穿一次 | 一条重要的通知 |
| [RowExpand](#rowexpand#rowexpand) | emphasis, build | 80 f | 一条收件箱行在原地展开成它的消息：同一个头像、发件人与主题移到页眉 | 一条展开成详情的列表项 |
| [PickList](#picklist#picklist) | emphasis | 70 f | 一块命令色板：敲入一个查询，列表一口气漂移，直到目标行落进高亮带，回车 | 在许多之中找到那一个 |
| [BoardDrag](#boarddrag#boarddrag) | build | 80 f | 一块项目看板；指针提起一张卡片，沿一条弧线带着它，放进另一列 | 工作在看板上向前推进 |
| [StepList](#steplist#steplist) | build, emphasis | 70 f | 一列阶梯式列表的轮播：活跃标签放大在图标 tile 旁，邻项按距离淡出，步进不断加速 | “每一种格式、每一种类型”的节拍：一长串类型逐一报出 |
| [TaskRun](#taskrun#taskrun) | build | 80 f | 各行带一个步进的 spinner 逐一加入卡片，spinner 收拢成一个弹出的勾，节奏不断加快 | 一个智能体或一次配置在逐步推进 |
| [ActionMorph](#actionmorph#actionmorph) | emphasis, build | 100 f | 一枚按钮变成自己的进度条，再收拢成一个勾，完成的标签从旁边滑出 | 一个场景的那一次动作：发布、发送、部署 |
| [Pointer](#pointer#pointer) | emphasis | 40 f | 一枚看起来对的指针：弧线行进、减速、抬起的影子、按压压扁、一圈柔光 | 产品场景里的任何按压、拖拽或悬停 |
| [PromptAnswer](#promptanswer#promptanswer) | build | 150 f | 敲出并发送一个提示，文字飞进它的气泡，一张答复卡片从输入框里逐词长出 | 一个智能助手被提问并作答 |
| [ChatThread](#chatthread#chatthread) | build | 180 f | 窗口里的一段聊天：输入中的圆点涨成消息，从输入框敲出并发送一条回复，“已读”落定 | 两个人之间的对话 |
| [SettingsCard](#settingscard-toggleswitch-valueslider-selectframe#settingscard-toggleswitch-valueslider-selectframe) | build | 130 f | 一张由指针驱动的设置卡片：开关、分段控件与滑块依次被改 | 配置产品，一次一个控件 |
| [ToggleSwitch](#settingscard-toggleswitch-valueslider-selectframe#settingscard-toggleswitch-valueslider-selectframe) | emphasis | 9 f | 一枚开关：旋钮带拉伸与一点小过冲滑到位，轨道染上强调色 | 打开或关闭一项设置 |
| [ValueSlider](#settingscard-toggleswitch-valueslider-selectframe#settingscard-toggleswitch-valueslider-selectframe) | emphasis | 24 f | 滑块圆钮沿缓动关键帧跟随，拖动时胀起一圈柔和的强调色光晕，数值收在胶囊里 | 一个值被拖到新的设定 |
| [CalendarWave](#calendarwave#calendarwave) | build | 60 f | 一周以波纹填满：日程先以浅色幽灵斜穿过一周出现，然后取得各自的色调 | 一张自己填满的日程表 |
| [PhoneDrop](#phonedrop#phonedrop) | enter, build, exit | 140 f | 一部手机带着分量落下，一条通知落定，镜头推进它的回复框，发出一条回复，手机离开 | 手机上收到并回复一条消息 |
| [SelectFrame](#settingscard-toggleswitch-valueslider-selectframe#settingscard-toggleswitch-valueslider-selectframe) | emphasis | 18 f | 一圈 2 px 的强调色选框从左上角拖开，手柄逐一弹出 | 画布上的某样东西被选中 |
| [HubPill](#hubpill#hubpill) | build | 75 f | 文字追加进一枚随内容加宽、从彩色走回墨色的胶囊；每个词带来一枚带连接圆点的工具 tile；tile 从镜头前飞出 | 集成用一句话说出（“它连接你用的那些工具”），一件工具一枚 tile |
| [GhostFill](#ghostfill#ghostfill) | build | 60 f | 围着标志的幽灵槽位逐枚取得颜色（一次一枚应用 tile），散落各处，越来越快，少数几枚旁边弹出标签胶囊 | “一整套工具在一个地方”的节拍：一个注册表、一套套件、模板 |
| [FeedRush](#feedrush#feedrush) | emphasis | 80 f | 一条评论信息流逐行填满，涌成一道竖向拖影，同时读数狂奔，然后猛刹车，停在高亮的中间一行 | “它读完了全部，并找到重要的那一条”的节拍 |
| [StatCount](#statcount#statcount) | enter, emphasis | 60 f | 玻璃质感的统计卡硬切在一片画面之上的空白处，数字出现并以整数计数，各自速度不同 | 用数字讲一个问题的代价或规模 |
| [HandleGather](#handlegather#handlegather) | emphasis | 26 f | 一个词以鲜墨色敲出，同时小方块从画幅四周跳进来，锁定成它选择框的手柄 | 在画布上圈出一个名字或标题：设计或智能体工具的开场 |
| [DotCaret](#dotcaret#dotcaret) | enter | 40 f | 一枚圆点落进浏览器地址栏并拉伸成光标；占位文字消失，输入框加宽，视图推进 | 一次搜索或请求的开始：敲字前的一刻 |
| [ChipRoll](#chiproll#chiproll) | emphasis | 45 f | 句子里的一枚应用芯片像老虎机滚轮一样滚到下一件工具，上下邻项淡出，整行合拢 | “它与这一切都能配合”的节拍，在一行之内说出 |
| [LinkPanel](#linkpanel#linkpanel) | build | 70 f | 一列来源以括号连接线接到面板的各行，光脉冲沿线跑过，每行在自己那道脉冲到达时点亮并落定，总数逐级累加 | “一切汇入同一个地方”的节拍：跟踪、同步、各来源汇成一个结果 |
| [BentoFly](#bentofly#bentofly) | enter | 20 f | 切镜时，照片瓦片、色块瓦片、圆盘与胶囊从四面八方带着已有的动量到来，刹车排成 bento 网格 | 一个世界或一组故事同时组装起来：一个章节的开场 |
| [SendLaunch](#sendlaunch#sendlaunch) | join | 24 f | 发送按钮抬起飞走，输入框落出画幅；切镜时，暗底上一小簇像素火花把应用窗口以拖影引入 | 一个提示被发送、产品开始运转：从请求到结果 |
| [FileDrop](#filedrop#filedrop) | build | 40 f | 指针沿弧线把一份文件带进来，文件像钟摆一样从针尖下摆动，放进输入框，发送按钮出现 | 一份文档交给产品：一份合同、一份简报、一张表格 |
| [Cursor3D](#cursor3d#cursor3d) | emphasis | 20 f | 一枚厚实的挤出箭头光标（缎面顶面、侧壁与柔和影子）滑到按钮上，按压并在缓慢倾斜中停住 | 柔和三维产品世界里的一次按压 |
| [BackdropSwap](#backdropswap#backdropswap) | emphasis | 35 f | 一部手机停在画面中心，身后的图片每五帧硬切一次，手机随每次切换挪动几像素 | “无论你在哪里”的节拍：一个产品出现在许多地方 |
| [FloodAway](#floodaway#floodaway) | exit | 30 f | 一行字四周的卡片逐张被饱和色淹没，保持形状与圆角，然后一次性向外吹散，外围的先走，途中转为侧立 | 清空画面只留一行字：“太多了”，然后是答案 |
| [StickyType](#stickytype#stickytype) | emphasis | 16 f | 一枚便利贴标签以方形出现，随文字敲入而拉伸，并画一条连接线指向它标注的东西 | 钉在设计、页面、计划上的一条评论或便签 |
| [RowCool](#rowcool#rowcool) | build | 60 f | 一条微光页眉下的进度日志：每行带着自己的动词、以图标的颜色落下，随下一行到来冷凝成墨色，整块被轻轻上推 | 一个智能体在逐步推进，每一步的类型都看得见 |
| [SkeletonSweep](#skeletonsweep#skeletonsweep) | build | 34 f | 染色的骨架条一帧一行地级联，然后一道暖色光带扫过，把它们变成身后的真实文字 | 一份答复或文档被一口气写出 |

<!-- /library:pieces -->

## 设计基准

影片里的产品 UI 只有在细节充足时才读起来真实：一张画着两条灰线的通用白卡片读起来廉价。这里的每一件素材都按这个标准搭建，你在它们旁边添加的任何东西也应当如此。

- 语境：焦点组件待在它的应用里（带标题栏与侧栏的窗口、一块色板、一部手机、带页眉与输入框的面板），而不是独自悬在空底面上。
- 焦点组件内部的密度：头像、名字、时间戳、状态与计数、小图标、发丝分隔线、键盘提示、悬停与聚焦状态。可信的数据（真实的名字、金额、文件名、时间），每一行都不同。
- 文字层级：一个标题字重（600-660），正文 400-560，弱化的次级行；1080p 下主 UI 文字 30 px 或更大，次级行 24 px 或更大。
- 表面：同一个家族（`surfaceStyle(L, level, radius)`：一条发丝线、一条受光的顶边、一层染成底色的层叠阴影、唯一一束来自上方的光）；圆角每件素材一个刻度；四周内边距均匀；胶囊有内边距（上下各四分之一文字尺寸，左右 0.7：用 `Pill`）。
- 什么都不被裁切：行与标签的尺寸容得下自己的文字，滚动列表只在卡片边缘处变软。
- 标志：每一件展示应用的素材都接受 `mark`（一个 React 节点，例如一枚 `<Brand>`）；没有时它画一枚中性字形 tile。绝不重画真实产品标志的仿制品。
- 第三方真实界面（GitHub、VS Code、Figma、Slack、一款邮件应用）：要么只展示产品的标志（`<Brand>`、`<BrandTile>`），要么忠实而细致地重建它的真实界面——它自己的布局、颜色、图标与措辞，并装入影片的内容。从[宿主界面](/v2/library-hosts)（`GitHubPullRequest`、`GitHubIssueColumn`、`VSCodeWindow`）出发；缺的宿主就按真实产品当下的截图逐一元素重建。绝不要粗糙的假模型（一个写着宿主名字、带标题栏和两条线的灰盒子）。

绝不要：按压时的屏幕抖动或闪光、一张边上升边淡出的卡片离场、某样东西突然变成强调色、毫无缘由的变色或明暗切换、若有若无的渐变底面或壁纸、只亮了一半的按钮、一行字边敲边把剩下的词一次性落齐。

每件素材都接受一个外观 `L`（`lookLight(accent, ground)` 或 `lookDark(accent, ground)`）、`at`（它的首帧）、自己的内容与 `speed`（1 即实测时序；素材内部的指针、光标与勾都随之伸缩）。素材内部的时间以 `at` 为基准。全部逐帧确定。

## 共享部件

### 表面与小部件
`surfaceStyle(L, level, radius)`；`<AppPane L w h title mark icon sidebar sideW right size>` 一个桌面窗口（三枚中性圆点、标志与名字、右侧一枚节点、一个可选侧栏；子元素填满内容区，`paneBar(size)` 是栏高）；`<PaneSidebar L items active heading more>`；`<SearchField L w placeholder hint>`；`<Pill L label color icon size>` 一枚有内边距的标签；`<KeyHint L k size>` 一枚键帽；`<Face name color size>` 一枚中性字母头像，`<Presence L color size>` 是它的在线圆点；`<MarkSlot mark icon colors size>` 传入的标志或一枚字形 tile；`<Notice L n w size>` 一张通知卡片（`n = { title, body, time, app, icon | letter, colors, mark }`）。

### Pointer
一枚看起来对的指针：一支 macOS 比例的箭头（笔直的左缘、缺口、尾巴），近黑色、顶面受光，白色描边为高度的十分之一，两层阴影在行进时散开、落定时合拢，快速横移时身体前倾，静止时 2 px 的游移，按压压扁，一圈柔光。
```tsx
<Pointer keys={[{ f: 8, x: 1500, y: 1000 }, { f: 30, x: 990, y: 560 }]} clicks={[32]} size={66} ring="#9DB6FF" exitAt={60} />
```
- `keys` 是 `{ f, x, y, curve, bow }`（x、y 为针尖）；关键帧之间它走弧线（`bow`，距离的 0.14，至多 120 px；某个关键帧自己的 `bow: 0` 让进入它的那段变直，用于沿轨道的拖拽），并早早开始向目标减速（`cubic-bezier(0.3, 0.05, 0.12, 1)`）。`pointerAt(frame, keys)` 给出它的位置，供它携带之物使用。
- 数字：3 f 内压到 0.84，7 f 内带着一点小过冲弹回；圆环 20 f 内从尺寸的 0.25 长到 1.5，同时淡出，模糊 1 到 5 px。`pressOf(frame, clicks)` 给出按压量（0-1），供目标作出回应。
- 离场：从 `exitAt` 起它向右下滑出（520、380 px），ease-in 并淡出，`exitDur`（14）帧后消失。这期间的大部分时间它还在画面上：把 `exitAt` 设在下一个场景到来前 `exitDur` 帧，或缩短 `exitDur`（`exitAt={T.tap} exitDur={8}`）。
- `touch`：触屏上的一根手指代替箭头：一枚柔软的圆形接触点，直径 `size`，半透明，因此它下面的标签仍然可读，以触点为中心（`keys` 给出它的中心）。行进时淡淡地显示（手指在玻璃之上），落定时沉下，按压时加深并缩小 14 %，圆环从它绽放，到 `exitAt` 时抬起（在原地略微长大并淡出）。`<Pointer touch keys={...} clicks={[T.tap]} size={84} />`
- 用哪一种形态：鼠标下的桌面应用或网页用箭头；`hand` 只用于鼠标下的链接；任何手机或平板屏幕都用 `touch`（手机上的箭头或手读起来像假的，还会盖住它点按的标签）。
- 注意事项：目标必须回应按压（之前先有悬停填充、一次下沉、一次状态变化）；把它保持 56-80 px 高。

### Caret, InkTyped, InkWords
`<Caret color height typing since />` 一条竖线，敲字时为实线，空闲时每 15 f 闪烁。`<InkTyped text times color born />` 敲出的字符落在各自的关键帧上（`typingTimes(text, start, fps, cps, seed)`，绝无爆发式成串出现），每个字符以强调色诞生，6 f 内冷凝成墨色。`<InkWords text start every color born />` 每两 f 一个词，以强调色、带 3 px 模糊在 45 % 处诞生，5 f 内落定（流式答复）。

## 堆叠

### NoticePile
一条通知独自落下并被按住，然后第二条，再越来越快地堆成一摞带纵深的通知堆；可选地，整摞再收合成一张露出两条唇边的卡。用于“它不断涌来”（订单、消息、注册）。
```tsx
<NoticePile L={lookDark('#FF7A3D', '#0E0F13')} items={orders} at={T.pile} hold={40} collapseAt={128} y={300} w={1080} size={40} />
```
- 数字：第一条在 12 f 内从 1.30 收缩到 1.0 落下，模糊 28 到 0；其后每条上升 120 px 进入前排槽位，走过 59、76、87、93、96、98、100 %（6 f），从 0.95 的缩放与 6 px 模糊起步；更早的逐级退后一个槽位：缩放 1、0.943、0.894、0.849、0.807，模糊 0、1.2、2、2.8、5，更暗，且各降一级，让每条的全部文字（标题与正文）都显在前一条之下，自己只露出顶部的内边距。第一条之后的间隔：按住，18、11、8、6、5、4、4、3。收合：从后向前，间隔 2 f，每条 9 f ease-in。
- `stack="lips"`：改为紧密的一摞，身后每条只露出卡片的一条边，不带文字。`pitch` 以 px 设定级差（绝不能让一行文字被遮住一半）。
- 注意事项：第一条按住 30-45 f；每条的文字都要真实且各不相同。

### CardFan
一张卡片收缩着落下，把兄弟卡从身后扇出，按住，再把它们折回，然后向上离开。用于“它与其余部分相连”。
```tsx
<CardFan at={T.fan} w={1000} h={204} lift={0.46} cards={[<Notice ... />, <Notice ... />, <Notice ... />]} fanAt={26} foldAt={72} exitAt={86} />
```
- 数字：落法同 NoticePile 的第一条，从左侧滑入 340 px，走指数尾巴（半衰期 3.5 f），从 `blur` px（12）的对焦模糊中出来，模糊每 2.5 f 减半（约 8 f 变锐，绝不是一团拖影）；身后每张卡 8 f 滑出，间隔 4 f，上移卡片高度的 `lift`、左移宽度的 0.07，整组转 `turn` 度（1.5；取 0 则与画幅保持平行）；折回 9 f ease-in；向上离场，每级是上一级的 1.5 倍（12 f），带一道竖向拖影。
- 注意事项：身后卡片用短标题；它们的正文保持隐藏。

### BannerPop
一条横幅从图标里长出：一枚只有图标的模糊胶囊 4 f 内向右加宽、同时变锐，一枚徽标弹出，标题与正文逐词到来（每个词上升 0.3 em、以自己的墨色落位：无模糊、无颜色拖影；`born="#hex"` 让词以某种颜色诞生并去模糊），横幅上升 56 px，一道光泽横穿一次。用 transform 定位。
```tsx
<BannerPop L={lookDark('#5B86FF', '#111216')} at={T.banner} n={{ title: 'Assistant', body: 'Want me to test a lower price this week?', time: 'now', icon: 'Tag' }} w={1340} size={42} />
```
- 数字：宽度在 0-4 帧走过 0.15、0.3、0.62、0.9、1，模糊 8 到 0；徽标在 +3 f；词从 +4 f 起每 2 f 一个；上升 56 px，走指数尾巴（半衰期 4 f）；光泽在 `sheenAt`（44 f），历时 10 f。
- `leaveAt` 与 `leaveTo`（`'right'`、`'left'`、`'up'`）：整条离开，14 f 内不断加速（每级是上一级的 1.3 倍），在最后一个绘制帧上完全离开画幅，绝不淡出，绝不在半途被移除。上方有一行字时走侧向：`<BannerPop ... leaveAt={T.cue + 50} leaveTo="left" />`。
- `badge` 默认取通知红：在使用虚构色板时自行设定。
- 注意事项：正文一行；更多内容就展开它（RowExpand）。

## 列表与网格

### RowExpand
窗口里的一只收件箱（侧栏是文件夹与标签，列表页眉带计数与搜索），其中一行在原地展开成消息：一枚指针弧线落到这一行上，整行染上悬停填充，按压使它下沉 1 %，这一行自己的方框越过列表长成消息卡；头像、发件人、时间与主题是同一批对象，移到页眉，未读圆点清掉，随后正文块与操作栏（带按键提示的 Reply）升起。指针接着移到 Reply 上并悬停。`closeAt` 把它折回。
```tsx
<RowExpand L={lookLight('#2B5BFF', '#E9EBEF')} rows={mail} index={1} at={T.inbox} openAt={46} closeAt={124} toLine="to me · Tuesday 14 May" detail={[<Para />, <LineItems />, <Attachment />]} w={1680} h={900} size={31} mark={<Brand ... />} />
```
- 行：`{ from, color, time, subject, preview, unread, tag: { label, color }, attach, mark }`；900 px 的窗格里 size 31 时 4 行。`mark` 在头像的位置画一枚标志或图标（一家公司的标志、一枚应用 tile），行里与展开后的页眉里都如此。
- `rowExpandGeometry({ index, x, y, w, h, size }, frameW, frameH)` 以画幅 px 返回收拢时的 `row` 方框、展开后的 `card` 方框与 `reply` 按钮的中心，供自带的指针或一件你自己的转场使用（`pointer={false}` 隐藏内建指针）：`const g = rowExpandGeometry({ index: 1, w: 1680, h: 900, size: 31 }, 1920, 1080);`
- 数字：悬停填充 4 f，从展开前 12 f 开始；按压提前 2 f；展开 20 f，走 `cubic-bezier(0.3, 0, 0.1, 1)`（位置、尺寸、圆角从尺寸的 0.5 到 0.95、阴影等级 1 到 6）；主题放大 1.45 倍；详情块从 +10 f 起上升 18 px，间隔 3 f；指针在 +48 f 到达 Reply；收拢 18 f。
- 注意事项：给消息真实的内容（一个金额、几行条目、一个附件）；预览保持短到能一行放下。

### PickList
一块命令色板：查询以可信的节奏敲出，从第一个键起，列表一次减速运动漂移，直到 `target` 行落进固定的高亮带（横贯整行）；落定时高亮带泛起一圈光环，该行显示自己的回车提示，色板推进 3 %，随后底栏的 Enter 键按下，一个勾弹出。
```tsx
<PickList L={lookLight('#2B5BFF', '#E9EBEF')} rows={people} target={11} query="lea" at={T.pick} dur={36} w={1320} size={30} />
```
- 行：`{ name, role, color, presence, status: { label, color }, trail }`。
- 数字：从 +12 f 起以每秒 8 个字符敲字；从第一个键 + 2 f 起漂移 `dur`，走 `cubic-bezier(0.25, 0.6, 0.1, 1)`，快速时各行模糊至多 1.6 px；光环 2 px、8 f，外加一圈 14 px 外的第二环淡出；24 f 内从 1 推进到 1.03；落定后 `pickAt`（16 f）按 Enter。
- 注意事项：12 行以上，漂移才读作一次搜索；查询应匹配目标的名字。

### BoardDrag
窗口里的一块项目看板；指针拿起一张卡片，放进另一列。卡片抬起（缩放 1.04、倾斜 2.5 度、顶部阴影），原列合拢空缺，它沿弧线跟着指针走，目标列张开一个虚线占位、下面的卡片依次下移，松手时它落进槽位，两列的计数同时变化。
```tsx
<BoardDrag L={lookLight('#E8572A', '#ECEBE8')} columns={columns} from={[0, 0]} to={[1, 0]} at={T.board} pressAt={42} dur={30} w={1680} h={900} size={30} />
```
- 卡片：`{ id, title, tag: { label, color }, who, whoColor, due, comments, checks }`；900 px 下 size 30 时每列至多三张（放入后四张）。
- 数字：悬停 4 f，从按压前 10 f 开始；抬起 8 f；空缺从 +4 f 起用 10 f 合拢；拖拽 `dur`，走 `cubic-bezier(0.4, 0, 0.15, 1)`；占位从拖拽的 45 % 起用 10 f 张开；落定 10 f。
- 注意事项：标题在列宽内保持一行。

### StepList
一列阶梯式列表的轮播：一枚带四道强调色星形勾的 tile 显示活跃项的图标；旁边活跃标签以墨色放大，邻项按距离淡出。步进不断加速。用于“每一种格式、每一种类型”。
```tsx
<StepList L={lookLight('#E8572A', '#F4F4F2')} items={[{ label: 'Video', icon: 'Video' }, ...]} at={T.formats} every={[10, 8, 7, 6, 5, 5, 4, 4, 4]} size={84} />
```
- 数字：每步走一个间距（尺寸的 1.25），以指数式到达（半衰期 1.1 f：2 f 内走 70 %，尾巴在按住期间继续跑）；图标以硬切换；邻项为 55、28、10 %，按距离混合，模糊至多 1.4 px。
- 注意事项：8 项以上，标签要短；一步低于 4 f 时标签就不再可读。

### TaskRun
各行带一个步进的 spinner 逐一加入一张卡片；下一行到来时前一行收拢（spinner 收成一个弹出的勾，标签换成完成词，标题变成墨色）；节奏不断加快，卡片满了一整屏就滚动一次，页眉（带 `mark`，或用 `icon` 的一枚强调色字形 tile；两者都没有时标题独立成行）计数“n of N”。卡片随自己的行从顶边一起长高（`grow`，默认 true），因此绝不会以半空的板子打开。
```tsx
<TaskRun L={lookDark('#4F7BFF', '#0B0C10')} at={T.build} title="Setting up your store" working="Setting up" done="Created" doneAt={78} tasks={tasks} w={1180} size={38} />
```
- 数字：间隔 12、11、10、8、6、5、4、3、3；一行在 4 f 内淡入并上升 20 px，同时卡片在落定中长高一行（半衰期 3 f）；收拢中的行在第一帧上就开始画勾（没有裸圆点），随后完成词与墨色 4 f 内划入；滚动一行 6 f。
- 注意事项：`doneAt` 之后留 10 f 再切。

### CalendarWave
一周以波纹填满：一张日历卡片（标志、月份、Today、Day / Week / Month 切换、星期表头、小时线、横过今天的一条当前线）；每个日程先以自己颜色的浅色幽灵出现，随一道波斜穿过这一周，然后取得各自的色调、色条、标题与时间。
```tsx
<CalendarWave L={lookLight('#2B5BFF', '#E9EBEF')} events={[{ day: 0, start: 9, len: 1, title: 'Stand-up', color: '#3D6BFF' }, ...]} at={T.week} wave={24} w={1680} h={900} size={33} />
```
- 数字：日程开始于 `at + (distance ^ 0.85) * wave`；幽灵 5 f 内从 0.92 缩放到 1，颜色与文字 6 f、再晚 5 f；当前线在波之后 10 f 内横过今天画出。
- 注意事项：900 px 下 size 33 时一小时格能放下一个标题与一个时间；除非紫与绿是产品自己的颜色，否则不用。

## 输入与状态

### PromptAnswer
一个提示在两行高的输入框里敲出（工具胶囊、模型胶囊、麦克风、发送），一枚指针在最后几个词落位时弧线落到发送上，发送圆盘回应一次按压，文字飞出输入框、进入它自己的中性气泡，一张答复卡片从输入框里长出：智能助手的标志与一道微光掠过的状态，答复逐词到来，一行结果（一份文件与两个动作），状态落定为所花的时间。
```tsx
<PromptAnswer L={lookLight('#E8572A', '#EFEDEA')} at={T.prompt} prompt="Draft a launch note for Friday" answer="Field kit 2 ships Friday: ..." status="Writing" y={850} w={1360} size={34} mark={<Brand ... />} />
```
- 数字：从 +8 f 起以 `cps`（17）敲字；最后一个键后 `pressDelay`（12）f 按压；指针从敲字结束前 24 f 出发；文字到气泡 16 f，走 `cubic-bezier(0.3, 0, 0.1, 1)`；卡片从 +10 f 起长 16 f；状态 34 f；词每 2 f 一个；结果行在词之后 12 f 升起。
- 注意事项：提示在输入框里一行放下；答复两三行。

### ChatThread
窗口里的一段聊天：页眉（带在线点的头像、名字、“当前在线”、通话图标、`mark`）、一条日期分隔线、消息串与输入框。收到的消息由气泡里的输入圆点预告，气泡随即涨成消息，词像水洗一样漫入；发出的消息敲进输入框，发送圆盘点亮并按压，文字飞出输入框、进入右侧自己的气泡；“已读”在最后一条下落定。`f` 为负的消息是历史消息。
```tsx
<ChatThread L={lookLight('#2B7BFF', '#E9EBEF')} at={T.chat} macro={1.9} msgs={[{ f: -60, text: 'Did the samples arrive?' }, { f: 26, text: 'Are you free tomorrow at ten?', typing: 22 }, { f: 92, text: 'Yes, works for me', me: true }]} />
```
- 数字：圆点气泡 7 f 展开（模糊 7 到 0），圆点以 20 f 的周期弹跳；涨成消息 9 f；幽灵与墨色两道水洗各 10 f，分别从 +2 f 与 +6 f 起；输入框以每秒 15 个字符敲字，在发送前 10 f 结束；发出的文字飞行 14 f；消息串每条消息升起 10 f；整体拉远 22 f，走对数空间。
- `push={{ at, to, dur, back }}` 在有人敲字时向输入框推进：从 `at`（相对素材自己的 `at`）起，视图 `dur`（24）帧内从 1 缩放到 `to`，对数空间里的 ease in-out，并从 `back` 起缓动退回。`<ChatThread ... push={{ at: 60, to: 1.3, back: 96 }} />`
- `fit`（默认 true）：窗口绝不高过整段消息串所需（页眉、日期线、每条消息、“已读”、输入框），因此 `h` 是上限，三四条消息得到一个矮窗口，而不是头顶留出空空的三分之一；`fit={false}` 则严格保持 `h`。
- 注意事项：每条消息一行；三到六条。

### ActionMorph
一枚变成自己进度条、再收拢成一个勾的按钮：指针到达使整枚胶囊变暗（`hoverAt`），按压使它下沉，它加宽成一根进度条，颜色缓变成同色相的浅色轨道（暗色外观下是深色轨道），填充——全强度的强调色——从左侧生长，实时状态以两种墨色在填充边缘处硬切；随后它收缩成一枚圆盘，勾画出，完成标签从旁边滑出。任何强调色上都读得清，浅黄也一样。
```tsx
<ActionMorph L={lookLight('#2B5BFF', '#E9EBEF')} label="Publish" working="Publishing" doneLabel="Live on field.studio" at={T.publish} pressAt={64} hoverAt={55} dur={44} size={40} w={400} trackW={1100} />
```
- 数字：悬停 4 f，胶囊暗 10 %；下沉 4 %，3 f；加宽 14 f（`cubic-bezier(0.3, 0, 0.1, 1)`）；进度 `dur` 帧，带小停顿；收缩 12 f；勾 7 f；完成标签 14 f。
- 进行中的标签独立成行（"Creating link"）；`percent` 加上滚动的数字（"Creating link 76%"），只在数字本身是重点时用。
- 注意事项：把它放在一张真实卡片的底部（正在发布的东西），并用 `Pointer` 在 `at + pressAt` 上的一次点击驱动它。

### SettingsCard, ToggleSwitch, ValueSlider, SelectFrame
`<SettingsCard L rows at title sub mark>` 一张由指针驱动的设置卡片：每行为图标 tile、标题、说明与一个控件（`{ kind: 'toggle', on, clickAt }`、`{ kind: 'segment', options, active, to, clickAt }`、`{ kind: 'slider', keys, format }`）；指针按时间顺序走访各控件并逐一按压，并沿轨道直线拖动滑块的圆钮。`<ToggleSwitch L onAt offAt size />` 旋钮带拉伸滑到位（中途宽 30 %，9 f，一点小过冲），轨道 6 f 内染上强调色（即它的状态）。`<ValueSlider L keys w size format pill />` 圆钮沿缓动关键帧跟随，拖动时胀起 10 %、带一圈柔和的强调色光晕。`<SelectFrame L at left top w h tag />` 一圈 2 px 的强调色选框从左上角拖开（12 f），手柄每隔 2 f 逐一弹出。
- 注意事项：一次只改一个控件；卡片里其余一切都保持自己的状态（卡片保留一个缓慢的闲置动作）。

### PhoneDrop
一部手机带着分量落到一块锁屏上（状态图标、日期、时间、两条旧通知作唇边、手电与相机、主屏条），一条新通知带着模糊滑入并在顶部落定，镜头推进它的回复框，一条回复敲出并发送，镜头拉回，手机向上加速离开。
```tsx
<PhoneDrop L={lookLight('#2B5BFF', '#E6E8EC')} at={T.phone} n={{ title: 'Rosa Diaz', body: 'Can we move it to tomorrow?', time: 'now', letter: 'R' }} reply="Sure, see you at ten" w={480} />
```
- 数字：落下 18 f，走 `cubic-bezier(0.15, 0.7, 0.1, 1)`，从后仰 12 度起步；通知从 +20 f 起 8 f，模糊 10 到 0；从 +36 f 起 22 f 内推进两倍（`cubic-bezier(0.6, 0, 0.1, 1)`）；从 +56 f 起敲字；最后一个键后 10 f 发送；+100 f 拉回（16 f）；+122 f 离开，每级是上一级的 1.45 倍。
- 注意事项：`screen` 是壁纸：一种纯色或一张真实图片，绝不用若有若无的渐变。

## 信息流、填充与连线

### FeedRush
面板里的一条评论信息流（标题、一个带 spinner 的“正在读取”计数器）一次填一行，然后越滚越快、涌成一道竖向拖影，计数器狂奔，猛地刹车，停在中间一行高亮上。用于“它读完了全部，并找到重要的那一条”。
```tsx
<FeedRush L={lookLight('#2B5BFF', '#E9EBEF')} rows={feed} target={9} at={T.feed} intro={3} every={8} dur={54} pass={24} total={3412} />
```
- 行：`{ name, color, time, text }`；12 行以上，各不相同；`target` 是它停上的那一行。
- 数字：开头各行每 8 f 一行（淡入上升 6 f，模糊 6 px 到 0）；冲刺（54 f，24 行）在前四分之一加速，中间五分之一以约一行一帧巡航，其余路程刹车；竖向拖影为速度的 0.11，以 px 计（至多 34 px）；计数器与行进同呈几何级数；高亮在最后 8 f 内填满；落定后再推进 2 %。
- 注意事项：停上的那一行文字要短到能整行读完；计数器每帧都是整数。

### GhostFill
围着标志的幽灵槽位（比底面深一个色阶，向场地边缘淡出）逐枚取得颜色，一次一枚应用 tile，散落各处，间隔不断缩短；少数几枚旁边弹出标签胶囊。用于“一整套工具在一个地方”。
```tsx
<GhostFill L={lookLight('#2B5BFF', '#F7F5F0')} at={T.suite} items={[{ c: 0, r: -2, icon: 'Music', colors: [...] }, ...]} cols={5} rows={3} center={<Mark />} labels={[{ item: 2, text: 'Beat sync', f: 52 }]} />
```
- 数字：一枚 tile 从浅色调到全色，临界阻尼（2.5 f 走完一半，约 10 f 落定；缩放 0.94 到 1）；场地从 `at` 起保持缓慢的推进与漂移（`idle`，每秒 0.8 %）；间隔 6、5、5、4、4、3、3、2、2、2、1 f；幽灵比底面暗 4 %，圆角 28 %；tile 为画幅高的 6.2 %，间距是一个 tile 的 1.42 倍。
- 注意事项：50-70 个槽位里填 12-20 个；真实的工具（`mark`），或各有辨识度的字形、每个配一对颜色。

### LinkPanel
各来源立成一列，面板带着等待中的行升起（名字、空白数字）；一条括号连接线把每个来源接到它的行上，光脉冲沿线跑过，每行在自己第一道脉冲到达时以强调色点亮，数字落位，行落回表面，总数逐级累加。用于“一切汇入同一个地方”。
```tsx
<LinkPanel L={lookDark('#3D8BFF', '#08090C')} at={T.links} sources={[{ title, thumb, chip: '1,204 clicks', row: { label, meta, value } }, ...]} totals={[{ label: 'Revenue', from: 3330, step: 37, steps: 9, prefix: '$' }, ...]} />
```
- 数字：来源带模糊落下，走指数式到达（半衰期 2 f）；每条连接线整条到来，从节点到行、两端各一个端口，6 f，间隔 2 f，从 +8 f 起，随面板落定而跟随（线端绝不在半空中）；脉冲从来源到行 12 f，间隔 3 f，每 24 f 一次，从 +10 f 起；行在 +22 f 点亮，间隔 3 f，亮 6 f 再用 10 f 落定；总数每 3 f 走一级。
- 注意事项：三到五个来源；总数必须与各行对得上。

### StatCount
玻璃质感的统计卡硬切在画面之上的空白处；数字三帧后出现，以稳定的速率按整数累加；更小的卡片围在四周加入，各自速率不同。用于一个问题的代价或规模。
```tsx
<StatCount L={lookLight('#1F8A8A', '#E9EBEF')} at={T.cost} cards={[{ label: 'Onboarding cost', sub: 'Last month', from: 10, to: 1240, rate: 27, prefix: '$', pill: { label: 'Paid' }, f: 0, cx: 0.24, cy: 0.66, w: 0.21 }, ...]} />
```
- 数字：一张卡 3 f 到位（模糊 10 到 0，缩放 1.05 到 1）；数字在 +3 f，每帧走 `rate` 个单位直到 `to`；胶囊在 +12 f；后面的卡片分别晚 11 f 与 7 f；玻璃：白色 74 %，带 22 px 的背景模糊，一圈 1 px 的白边，左下一团强调色光晕；圆角为卡片高的 9 %。
- 注意事项：放在图片或场景之上；每张卡速率不同。

## 句子里的零件

### HubPill
各词追加进一枚随内容加宽的集成胶囊，每个词经一段短促的颜色行走上墨；每个词都有一枚工具 tile 在胶囊周围弹出、下方带一颗彩点，同一颗点落在胶囊边缘；到 `flyAt`，tile 从镜头前飞出。用于集成，一句话说出。
```tsx
<HubPill L={lookLight('#1D1F24', '#F6F4EF')} at={T.hub} words={['Works', 'inside', 'your', 'stack']} tiles={[{ mark: <Brand name="figma" size={62} />, dot: '#F2B33D', dx: -0.31, dy: -0.21, word: 0 }, ...]} flyAt={62} />
```
- 数字：词每隔 12、14、9 f；胶囊 3 f 内步进到新宽度；颜色行走为金、玫瑰、珊瑚、鼠尾草绿、蓝、藏青、墨，每步 2 f；tile 3 f 内从 0.6 弹到 1，为画幅高的 0.11，圆角 22 %；飞出 12 f ease-in，到 1.35。
- 注意事项：三到五个词；tile 用工具的真实标志。

### ChipRoll
句子里的一枚应用芯片（标志与名字）像老虎机滚轮一样竖向滚动；下一枚芯片在下方以 30 % 露头，滚轮先蠕行，再步进，一次比一次快；芯片的宽度跟随自己的名字，整行合拢。
```tsx
<ChipRoll L={lookLight('#2B5BFF', '#F0F0F0')} at={T.roll} before="find every" after="file you made" chips={[{ name: 'Figma', mark: <Brand name="figma" size={40} /> }, ...]} steps={[22, 34]} stepDur={[6, 4]} size={64} />
```
- 数字：间距 1.1 em；邻项 30 %，带 2 px 模糊；第一步之前先蠕行 0.15 个间距；步进先 6 后 4 f，ease-in-out。
- 注意事项：名字一个词，三或四枚芯片。

### StickyType
一枚便利贴标签以小方形出现，随文字敲入而拉伸，同时一条连接线画向它标注的东西。
```tsx
<StickyType L={L} text="Make the title shorter" at={T.note} x={1160} y={150} to={{ x: 1200, y: 335 }} color="#FFD8BC" ink="#4A2A14" />
```
- 数字：方形 2 f 弹出；字母从 +3 f 起每帧 1.3 个，标签边缘比文字晚两帧；连接线从 +2 f 起 5 f，除非设 `bow` 否则为直线；标签高为文字尺寸的 1.9 倍，圆角 18 %。
- 注意事项：三或四个词；用产品里表示便签的颜色，绝不用随手一个黄色。

### HandleGather
一个词以鲜墨色敲出，同时四枚小方块散落出现在画幅四周，每隔两帧跳动，迟到地收拢，锁定成围着它的选择框的手柄；选择框染上一层浅色填充。
```tsx
<HandleGather L={lookLight('#2B5BFF', '#FFFFFF')} text="Your release notes" at={T.select} size={56} />
```
- 数字：字母从 +2 f 起每帧 1 个，4 f 内从强调色冷凝；方块在 +0、+2、+4、+5 f 出现，在 +14 到 +20 f 锁定；填充在 +23 f；方块为画幅高的 0.9 %；方框内边距 0.35 x 0.25 em。
- 注意事项：一个短词或名字。

## 输入与指针

### DotCaret
一枚悬在浏览器工具栏上的圆点落进地址栏，拉伸成光标；占位文字与标签页图标退场，输入框加宽，视图推进；随后一个查询以鲜墨色敲出。
```tsx
<DotCaret L={lookLight('#2B5BFF', '#F0F0F0')} at={T.search} dropAt={10} text="brand assets from the spring shoot" typeAt={30} />
```
- 数字：落下 3 f ease-in，拉长到 2.2 倍高；光标 3 f 内细到 2.5 px；输入框从 +3 f 起 6 f 内加宽到 1.7 倍；工具栏 8 f 内从 1 推进到 1.15。
- 注意事项：圆点应来自前一镜（一个句号、一颗球、一枚光标）。

### FileDrop
指针从右下沿一条减速弧线把一份文件带进来；文件挂在针尖下，像阻尼钟摆一样摆动，然后落进输入框的附件槽；发送按钮硬切出现，输入框长高。
```tsx
<FileDrop L={lookLight('#C4623E', '#F3F1EC')} at={T.attach} file={{ name: 'Lease agreement.pdf', size: '2.4 MB · 18 pages' }} greeting="What should we look at?" />
```
- 数字：沿指针弧线飞行 9 f，落定 6 f；摆动周期 12 f，飞行中约 30 度，20 f 内停稳；投放 5 f（缩放 1 到 0.9）；发送按钮与长高晚 8 f（4 f 内向上 22 %）。
- 注意事项：一份文件，名字要真实。

### Cursor3D
一枚厚实的挤出箭头（缎面顶面、更暗的侧壁、染成底色的接触阴影）滑到目标上，压进它的侧壁，带着缓慢的倾斜停住。接受与 `Pointer` 相同的 `keys` 与 `clicks`。
```tsx
<Cursor3D keys={[{ f: 10, x: 1300, y: 1070 }, { f: 30, x: 1080, y: 730 }]} clicks={[34]} color="#9FB0F7" ground="#33407A" />
```
- 数字：按压 3 f 进、6 f 回：缩放 0.9，侧壁到深度的 0.55，影子偏移减半；侧壁为尺寸的 13 %；影子偏移为尺寸的 (+0.11, +0.2)；闲置倾斜 4 度；尺寸为画幅高的 5.5 %。
- 注意事项：一部影片一枚，用于柔和的三维观感；目标在按压时改变状态。

### RowCool
一条微光掠过的页眉下的进度日志：各行一次一行地步进进场（细线上一枚轮廓图标、一个动词、一行灰色的细节）；每个动词以自己图标的颜色落下、冷凝成墨色，每一次到来把整块轻轻上推。
```tsx
<RowCool L={lookLight('#2B5BFF', '#EEF0F3')} at={T.work} card rows={[{ icon: 'Search', color: '#2B6BE8', verb: 'Searching', detail: '42 shots across three shoot days' }, ...]} />
```
- 数字：到访间隔 10、8、12、10、9、8 f；一行 8 f 内淡入（指数衰减）；动词保持自己的颜色 3 f，再 9 f 冷凝；整块保持居中，因此每次到来上滑半行（从静止起临界阻尼，3 f 走完一半）；在 `card` 上，新行由卡片长出的边缘揭示；微光 24 f 内掠过。
- 注意事项：一种步骤一个颜色，四到七行。放在它自己的 `card` 上（它随日志一起长）：围着它画一张固定卡片，前几行到访时会空着。

### SkeletonSweep
染色的骨架条，按将替换它们的文字量取尺寸，一帧一行地级联；随后一道暖色光带扫过，把它前方的条烘暖，把它们变成身后的文字。
```tsx
<SkeletonSweep L={lookLight('#E07A2E', '#FFFFFF')} at={T.answer} lines={[{ text: 'Brief: spring campaign', scale: 1.3, weight: 640 }, { text: '...', bullet: true }]} />
```
- 数字：一帧一行，每行 3 f 内从 0.2 加宽到 1；扫过在 rows + 8 f（一两行时为 rows + 1 f，绝不让孤零零的一条久等），14 f ease-in-out；条在光带前方 0.3 个块内烘暖。
- `plate`（true：外观的表面；或一种颜色）：整块背后的一张卡片，四周留一个文字尺寸的内边距，随第一条骨架条张开、随各行向下生长，绝不空着。用自己的底板（一张通知的盒子）时，把 `at` 设在它的第一帧，而不是它长完的时刻。
- 注意事项：绝不把骨架条留着当内容。它是起草中答复的加载状态，不是提出论点的方式：底板上孤零零一条骨架读作一块带加载条的空板；提出论点用一件文字素材。

## 场景与接场

### BentoFly
切镜时，照片瓦片、色块瓦片、圆盘与一枚胶囊从四面八方带着已有的运动到来，刹车排成 bento 网格。
```tsx
<BentoFly L={lookLight('#1E3A5F', '#F4F1EA')} at={T.world} cols={4} rows={3} tiles={[{ c: 0, r: 0, cw: 2, kind: 'photo', src: 'img/...', from: 'left' }, ...]} />
```
- 数字：行程的 70 % 在第一帧上完成（晚到的瓦片更少），其余 12 f expo-out；延迟 0-7 f；圆角为 tile 高的 20 %；沟槽为画幅宽的 1.4 %。
- 注意事项：把切镜放在它的第一帧；图片要真实；一或两块色块瓦片。

### SendLaunch
发送按钮被按下，向上向右抬起飞走，输入框同时从画幅底部落出；切镜时，一小簇方形像素的火花在暗底低处亮起，把下一个窗口从右下引入。
```tsx
<SendLaunch L={lookDark('#E8E8EA', '#0F0F10')} at={T.send} prompt="Build a booking app for a climbing gym" window={<AppPane ... />} winW={1190} winH={756} />
```
- 数字：按压 3 f；按钮 8 f 内上升画幅的 0.27（ease-in）；输入框从 +2 f 起 6 f 内落出，带 20 px 拖影；切镜在 +8 f；火花的光 9 f 内淡入，方形在 +20 f 前落出；窗口 +11 f 进场，+17 f 前进入 70 %，+24 f 落定，30 px 的横向拖影清散。
- 注意事项：窗口是提示的答案，用同一套产品外壳。

### BackdropSwap
一部手机停在画面中心，身后的图片每五帧硬切一次；手机随每次切换挪动几像素、转一度（于是每次切镜两侧都在动），它的影子落在每一次切换上。
```tsx
<BackdropSwap at={T.world} every={5} backdrops={[{ src: 'img/...' }, { color: '#1E4E8C' }, ...]}><Wallet /></BackdropSwap>
```
- 数字：每张恰好 `every` 帧；每张背景至多挪画幅的 0.4 %、转 1.5 度、缩放 2 %。
- 注意事项：别用与屏幕同色的背景；至多八张。

### FloodAway
一行字四周的卡片逐张被一种饱和色淹没，保持形状与圆角，然后一次性向外吹散，外围的先走，途中转为侧立。它清空画幅，只留下那行字。
```tsx
<FloodAway cards={[{ node: <Notice ... style={{ width: '100%', height: '100%' }} />, x: 0.17, y: 0.2, w: 0.29, h: 0.13, rot: -3 }, ...]} at={T.clear} color="#2F45D0" radius={31.5 / 140} />
```
- 数字：一张卡 3 f 内被淹没（自己的圆角、受光的顶边、无失焦），间隔 1-3 f；从 `blowAt`（6 f）起外围的卡先走，间隔 1 f，绝不在任何卡被淹没之前，12 f 二次 ease-in（从第一帧就开始移动），向外 0.28 个画幅宽，转 80 度，运动模糊至多 4 px；没有一张卡被淹没后停留超过 8 f。
- 注意事项：卡片必须已在画面上；那行字保持清晰；每个节点要填满自己的 w x h 方框、`radius` 与它的圆角一致，否则淹没不会恰好盖住卡片。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-ui`），另有只看那一件的命令：它的帧合成一张静帧（在影片项目里运行；要看动起来的版本用 `render --film library-ui --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| NoticePile | `library-ui` | 0-169 | `node scripts/frames.mjs library --strip NoticePile` |
| CardFan | `library-ui` | 170-281 | `node scripts/frames.mjs library --strip CardFan` |
| BannerPop | `library-ui` | 282-365 | `node scripts/frames.mjs library --strip BannerPop` |
| RowExpand | `library-ui` | 366-521 | `node scripts/frames.mjs library --strip RowExpand` |
| PickList | `library-ui` | 522-633 | `node scripts/frames.mjs library --strip PickList` |
| BoardDrag | `library-ui` | 634-765 | `node scripts/frames.mjs library --strip BoardDrag` |
| StepList | `library-ui` | 766-855 | `node scripts/frames.mjs library --strip StepList` |
| TaskRun | `library-ui` | 856-955 | `node scripts/frames.mjs library --strip TaskRun` |
| ActionMorph | `library-ui` | 956-1105 | `node scripts/frames.mjs library --strip ActionMorph` |
| Pointer (in ActionMorph) | `library-ui` | 994-1062 | `node scripts/frames.mjs library --strip Pointer` |
| PromptAnswer | `library-ui` | 1106-1295 | `node scripts/frames.mjs library --strip PromptAnswer` |
| ChatThread | `library-ui` | 1296-1495 | `node scripts/frames.mjs library --strip ChatThread` |
| SettingsCard | `library-ui` | 1496-1645 | `node scripts/frames.mjs library --strip SettingsCard` |
| ToggleSwitch (in SettingsCard) | `library-ui` | 1530-1560 | `node scripts/frames.mjs library --strip ToggleSwitch` |
| ValueSlider (in SettingsCard) | `library-ui` | 1590-1630 | `node scripts/frames.mjs library --strip ValueSlider` |
| CalendarWave | `library-ui` | 1646-1745 | `node scripts/frames.mjs library --strip CalendarWave` |
| PhoneDrop | `library-ui` | 1746-1895 | `node scripts/frames.mjs library --strip PhoneDrop` |
| SelectFrame | `library-ui` | 1896-1955 | `node scripts/frames.mjs library --strip SelectFrame` |
| HubPill | `library-ui` | 1956-2045 | `node scripts/frames.mjs library --strip HubPill` |
| GhostFill | `library-ui` | 2046-2135 | `node scripts/frames.mjs library --strip GhostFill` |
| FeedRush | `library-ui` | 2136-2265 | `node scripts/frames.mjs library --strip FeedRush` |
| StatCount | `library-ui` | 2266-2345 | `node scripts/frames.mjs library --strip StatCount` |
| HandleGather | `library-ui` | 2346-2395 | `node scripts/frames.mjs library --strip HandleGather` |
| DotCaret | `library-ui` | 2396-2485 | `node scripts/frames.mjs library --strip DotCaret` |
| ChipRoll | `library-ui` | 2486-2555 | `node scripts/frames.mjs library --strip ChipRoll` |
| LinkPanel | `library-ui` | 2556-2655 | `node scripts/frames.mjs library --strip LinkPanel` |
| BentoFly | `library-ui` | 2656-2695 | `node scripts/frames.mjs library --strip BentoFly` |
| SendLaunch | `library-ui` | 2696-2755 | `node scripts/frames.mjs library --strip SendLaunch` |
| FileDrop | `library-ui` | 2756-2825 | `node scripts/frames.mjs library --strip FileDrop` |
| Cursor3D | `library-ui` | 2826-2895 | `node scripts/frames.mjs library --strip Cursor3D` |
| BackdropSwap | `library-ui` | 2896-2945 | `node scripts/frames.mjs library --strip BackdropSwap` |
| FloodAway | `library-ui` | 2946-3005 | `node scripts/frames.mjs library --strip FloodAway` |
| StickyType | `library-ui` | 3006-3050 | `node scripts/frames.mjs library --strip StickyType` |
| RowCool | `library-ui` | 3051-3135 | `node scripts/frames.mjs library --strip RowCool` |
| SkeletonSweep | `library-ui` | 3136-3185 | `node scripts/frames.mjs library --strip SkeletonSweep` |

<!-- /library:reel -->
