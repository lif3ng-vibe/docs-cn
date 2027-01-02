---
title: "素材：标识、图标、字体、图片、实拍素材、声音与音乐"
---

# 素材：标识、图标、字体、图片、实拍素材、声音与音乐

影片展示或播放的一切，要么是代码，要么是用户自己的材料，要么是一份你已读过并记录其许可的文件。从取回第一个文件起，就在影片文件夹里维护一份 `CREDITS.md`。

## 目录
1. 公司标识
2. 界面图标
3. 字体
4. 照片与实拍素材
5. 音效
6. 音乐
7. CREDITS.md

---

## 1. 公司标识

一部讲述某产品与其他产品协作的影片，要把那些产品照原样呈现：邮件应用自己的标识、代码托管平台自己的标识、模型自己的标识。绝不重绘任何标识，也绝不让一个通用的信封或星火图形顶替真实 logo。

- **默认使用真实标识**。`<Brand name="gmail" />` 会以品牌自身配色从 `public/logos/` 绘制当前的官方文件（索引 `src/logos.ts` 能按它的任意名称找到它：`googlecalendar`、`google-calendar` 与 `Google Calendar` 是同一个标识）。工具包内置了影片最常展示的约 50 个标识（Google 2026 Workspace 图标、2025 Microsoft 365 图标、Figma、Slack、Linear、Notion、GitHub、各家 AI 实验室、各社交应用……），每一个都与品牌当前的真实 logo 比对过；`public/logos/CREDITS.md` 逐一记录其来源、许可与持有者。
- **其他任何品牌**：`node scripts/logos.mjs get <name...> --film .`（一次取多个：`get loom miro canva`）。它按以下顺序从开放素材库取最新的全彩文件：SVG Logos（gilbarbara/logos，CC0，全彩，持续更新）、svgl（MIT，含浅色与深色文件）、Wikimedia Commons（仅限公有领域或 CC0 文件），Simple Icons 只作最后手段（CC0，单色）。品牌表（`scripts/logo-brands.json`）记录了每个已收录品牌当前的标识，以及它弃用过的标识与配色，因此绝不会取到已弃用的文件。来源、许可与持有者写入 `public/logos/logos.json` 与 `CREDITS.md`；除此之外无需再传任何东西：随后 `<Brand name="loom" />` 即可绘制它。
- **终稿之前**：`node scripts/logos.mjs verify` 会列出影片代码所展示的全部仍是单色兜底或缺失的标识（退出码 1）；`node scripts/logos.mjs check` 会标记已弃用的标识、未核验的品牌和手绘的替身。
- **找不到标识时**：
  - 任何素材库都没有文件，或只有已弃用的文件：从该品牌的品牌页、新闻页或官网页面下载其官方 SVG，然后运行 `get <name> --file <svg> --from <where>`；绝不重绘，也绝不给另一个文件改色。
  - 到处都找不到矢量文件（Zoom 的 "zm" 应用图标）：改用品牌确实公开发布的字标（wordmark）。
  - 完全没有标识（某个操作系统功能，或健康、钱包这类子应用）：用母品牌的标识，旁边以文字排布产品名；绝不手绘图标。
- **颜色与底色**：无论 `color` 写了什么，全彩标识始终以自身配色绘制。以黑色绘制的标识（GitHub、Notion、X、Vercel、Apple、OpenAI、Linear）在深色底上取用其白色文件：`on="dark"`，或 `color="white"`。只有找不到文件的名称才回退到 Simple Icons 的单色字形：中性标识按底色取黑或白，其余取品牌自身的 hex 值；绝不用凭空发明的色调。
- **磁贴**（tile）：`<BrandTile name="slack" />` 按该品牌应用图标的样式展示标识：本身就是一整块磁贴的标识（Jira、Trello、Stripe、Zapier、Instagram）会铺满整格；其余标识都坐在白色磁贴上（Gmail、Calendar、Slack、Figma）。绝不为一个本没有彩色磁贴的产品发明一个。
- **标识只作指称之用**：无论文件用什么许可，标识都是其持有者的商标。展示某产品的标识，只为指称该产品本身（与谁协作、从哪里导入、运行在什么之上），且不作改动；绝不暗示用户未曾声明的背书或合作关系。每部影片只作一次集中呈现（磁贴排成一行、徽章排成一列，或一面标识墙）。

## 2. 界面图标

`<Icon name="Search" />` 来自 Lucide（ISC 许可，无需署名）：https://lucide.dev/icons。在 UI 内部（行、按钮、徽章、工具栏）使用它们，按影片尺寸取 1.5-2.5 px 线宽。绝不用 emoji 充当产品 UI 的图标。

## 3. 字体

内置字体（SIL OFL，本地加载，不联网）：Inter（带光学尺寸）、Geist、Geist Mono、Newsreader（衬线体，带光学尺寸）、Caveat。更多字体来自 Fontsource（`npm install @fontsource/<family>`；几乎全部为 OFL）。用户提供的品牌字体放入 `public/fonts/`，并配上 `@font-face` 规则。每部影片只用一种无衬线声音（除非品牌有自己的字体，否则用 Inter）；产品屏幕用 Inter 或品牌的 UI 字体；衬线体只在它是品牌的声音或字标时使用；等宽字体只用于代码与数据，绝不用于标签（[type.md](/v2/type)）。

## 4. 照片与实拍素材

绝不使用生成式图片。照片或片段只在两种情况下出现：用户提供了它，或它本就是产品的内容（产品所制造、查找、售卖或处理的对象，并以正被处理的状态呈现），且通过了图片门槛（[imagery.md](/v2/motion-imagery#house-rules)）；否则影片中一张也没有。按优先级排列：
1. 用户提供的截屏、产品照片、团队照片、客户实拍素材。
2. 代码：界面、文字、几何与光，足以撑起大多数发布影片。
3. 当产品的输入来自人（有人在说话、书写、烹饪、付款）时，一段已获许可的真实人物片段或照片可以让影片更有人味，但前提是它必须通过图片门槛（[imagery.md](/v2/motion-imagery)）：图片必须胜过一张泛泛的库存壁纸，弱图一律弃用。`node scripts/assets.mjs recipe "<the input>"` 能为 40 种常见输入找到片段（其余输入用 `assets.mjs search` 与 `get`；装有 Python、numpy 和 opencv 时，它还会筛查缩略图中的人物与文字；没有这些依赖时它会说明，并照常工作）。无需密钥的开放素材库在日常题材（食物、室内）上储备薄弱：若找不到合适的，就用代码构建对象（货架上的文字、以文字构成之物），也不要硬塞一张劣质图片。用 `assets.mjs grade --width 1600` 调整尺寸（`get --width` 并不能缩小所有来源）。检查取景是否契合你的用途（摄像头磁贴里需要有人正对镜头）。
4. 已获许可的库存素材，同样遵循上述规则（须为产品内容，且过得了门槛），手工或用脚本下载并记录在案：
   - Unsplash（https://unsplash.com/license）：可免费商用，无需署名（欢迎署名）；不得用于构建竞争性服务，不得原样出售副本。
   - Pexels 照片与视频（https://www.pexels.com/license/）：可免费商用，无需署名；不得暗示画面中出现的人物为其背书；不得原样出售副本。
   - Mixkit 视频（https://mixkit.co/license/#videoFree）：可免费商用的库存视频。
   每张图片都要调色并入影片的世界（所有图片一个整体观感），带着意图去呈现（纸上素净的卡片、文字中的一扇窗、视差底板），绝不用作文字后面的壁纸。

**当影片出现图片时，它们是影片的世界，而不是装饰**。要在节拍写就之前、从故事的需要出发选定它们：全片用同一批人物、同一个地点，可能的话用同一次拍摄（素材库的摄影师往往有一组同一家人或同一工作室的系列照片）。对照角色名单逐一核对图片中的人物：绝不让另一个大人或孩子顶替有名有姓的角色，绝不让第二个厨房顶替第一个。影片只有在照片通过图片门槛时才使用它；当它通过并构成世界时，要给它自己的全幅节拍，绝不用作白卡片或底板下面的壁纸（在照片上盖一张卡片或组合字标底板永远是错的）。UI 内的照片（头像、附件）属于产品内容。每一张都在 `CREDITS.md` 里记录（页面、作者、许可），在繁杂的照片上书写论断时，遵循 [type.md 中的配方](/v2/type#over-a-busy-photograph)。

**收束画面（payoff）是影片自己的**。它呈现的是影片中的人（见过的那张脸，或影片前文见过的细节）和产品自己的物件：当照片缺少它们时，把产品的标签、胶带或屏幕合成到物件上。绝不让别的品牌的包装、贴纸或标识出现在画面里，也绝不让人被裁切齐颈截断，除非裁切本身就是创意（一具无名的躯干是库存图，不是收束）。全尺寸检查每张图片（`frames.mjs still --frame N --full`），看有没有不属于影片的标识、标签与文字，一经出现就裁切、修图或换图。每张图片都要印证其文字的宣称：步骤之后的菜品要包含步骤点名的食材，标注为"after"的房间要真的呈现了改动；与说明相矛盾的图片要换掉，而不是绕着它写说明。

## 5. 音效

`scripts/sfx-catalogue.json` 收录了一批已录制的音效，其许可允许用于商业影片而无需署名（Mixkit Sound Effects Free License，https://mixkit.co/license/#sfxFree，以及 Kenney 的 CC0 音效包），每一个都经人耳评判其在影片中的功用，并做了测量（起振、峰值、响度、衰减、音高），以保证它恰好落在帧上。它只提供一套干声色板：咔嗒、滴答、键盘、纸张与布料、闷击和布料拂动。铃铛、风铃、玻璃、硬币、通知音、气泡、渐强、上扬、低频轰鸣与预告片重击都在它的 `rejected` 名单里，并附上未通过的那项测量，`get` 会拒绝它们（[sound-design.md](/v2/sound-design#3-hard-rules)）。

```
node scripts/sfx.mjs roles                  # click.hard click.soft key typing paper tick impact shutter whoosh.short
node scripts/sfx.mjs list click.soft        # strong and plausible picks first
node scripts/sfx.mjs get kenney-interface-click_001 mixkit-2384 ...   # -> public/sfx/* + src/sfx.ts
node scripts/sfx.mjs pick paper 2 --seed <film>       # a different pick per film
```

若素材库缺你需要的声音，可用其他来源（阅读许可页面并记录）：
- Freesound（https://freesound.org）：CC0 可自由使用；CC BY 需要署名；商业影片绝不用 CC BY-NC。
- Pixabay 音效（https://pixabay.com/service/license-summary/）：可商用、无需署名；但文件不得单独再分发，因此绝不提交进仓库。
- Kenney 音频包（https://kenney.nl/assets，CC0）适合 UI 咔嗒与拟音；它们的许多界面音是合成的蜂鸣：加入之前先测量并试听。
无论声音来自哪里，[sound-design.md](/v2/sound-design#3-hard-rules) 的规则都成立：不要有音高的、鸣响的、渐强的。绝不从游戏、操作系统或品牌里扒声音（知名设备的通知音、游戏的 UI 音效）。

## 6. 音乐

一部发布影片需要一段已获许可的配乐底（bed）：律动清晰（多数产品适用 95-128 BPM）、制作现代，除非创作简报要求，否则不带人声；还要有一个能与第一个创意对齐的"到来"时刻。

`scripts/music-shortlist.json` 收录了可通过脚本取回的已授权曲目，每条都做过测量：速度、律动确立的那一秒（配乐底从那里起）、4 秒能量曲线、情绪与适用场景。
```
node scripts/sfx.mjs shortlist --mood "warm quiet family" --energy 2   # ordered by fit; filter by --vibe, --energy, --bpm, --for
node scripts/sfx.mjs music mixkit-tech-house-vibes-130       # -> public/music/bed.mp3 + its licence and credit
node scripts/sfx.mjs music <url> --as bed --page <page you read> --licence cc-by-4.0 --credit "..."   # any other track
```
短名单中的情绪标签来自素材库数据。`sfx.mjs music` 会从取回的文件本身测量速度与第一拍并打印出来（`beats()` 要用这个数，不要用取整后的：网格偏 1 %，25 s 内就会漂移半拍）。然后把曲目对到画面上：
```
node scripts/sfx.mjs analyze public/music/bed.mp3                                  # its sections: the quiet stretch, the lift
node scripts/sfx.mjs fit public/music/bed.mp3 --hit 112 --len 530 --cuts 50,96,187   # the start for this film
```
`fit` 会列出能把影片的主重音（揭示、倾泻、片名）落在拍点上的各个起点，最优者在前：音乐在那里扬起，全片都有音乐垫底，开场不再是寂静。加上 `--cuts` 它会显示哪些剪辑点落在拍点网格之外（把剪辑点挪一两帧，或让一个声音把它带过去）。对于晚进的配乐底（`<Music enterAt={f}>`），传入 `--enter f`：曲目从该帧的 `startFrom` 处开始播放，打印出的网格也以影片帧计。按影片的世界选曲目：一部纸面编辑风格的影片与一部暗色舞台的影片不该共用一段配乐底。`shortlist --mood "<the film's world in words>"` 会按契合度排序，平局按本项目自己的次序处理，并把习作示例的配乐垫放在最后：绝不复用习作示例的曲目，也不复用你上一部影片的曲目。若影片的音乐在影片结束前就放完了，`frames.mjs check` 会判它不通过。

以下许可适用于公开发布的发布影片：
- Mixkit Stock Music Free License（https://mixkit.co/license/#musicFree）：网页、社交、广告；无需署名；绝不再分发该文件，也绝不把它注册进 Content ID 服务。
- CC BY 4.0（如 Kevin MacLeod / incompetech.com）：署名即可免费使用，署名须按作曲家要求的格式写在视频描述里。
- 付费曲库（Artlist、Musicbed、Epidemic Sound、Uppbeat Premium）：仅当用户持有订阅时使用；订阅有效期内，其许可覆盖已发布的内容。
绝不使用合成或 AI 生成的音乐。避开热门到观众一听就认出的曲目。

把音乐剪进影片：用 `fit` 给出的 `startFrom`（或在律动已确立的小节处），尽量把提示点放在它的强拍上（120 BPM 时，30 fps 下一拍是 15 帧），在揭示前留一口呼吸（`breaths`），并让音乐在片尾卡下自然余响消散，而不是戛然而止。

## 7. CREDITS.md

```
node scripts/sfx.mjs credits > CREDITS.md     # sounds, music, pictures and every mark the film draws, with pages and licences
```
然后补上字体（名称、OFL）以及脚本未取回的照片或实拍素材（页面、作者、许可）。随影片一并交付。
