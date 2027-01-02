---
title: Cinetic Studio 中文文档
description: 面向编码智能体的动效设计技能——写脚本、动画面、配乐剪辑、核对导出，成片连同可改的源码一起交付。（非官方中文翻译）
template: splash
tableOfContents: false
---

<div class="cinetic-hero">
  <span class="eyebrow-badge"><i></i>v3.1.0 · RELEASE · 1920 × 1080 · 60 FPS</span>
  <h1>给智能体一份简报，<br>取回一部<em>可以改的影片</em></h1>
  <p class="hero-lead">Cinetic Studio 是一款面向编码智能体的动效设计技能：它帮智能体写脚本、让画面动起来、跟着配乐剪辑、核对导出成品。你拿到的不只是影片，<b>还有改它的代码</b>。</p>
  <div class="cine-install">
    <span class="lb">TERMINAL</span>
    <code>npx skills add Leonxlnx/cinetic --skill cinetic-studio</code>
  </div>
  <div class="cine-cta">
    <a class="pri" href="#安装-studio">安装 Studio</a>
    <a href="/guides/studio">实战指南</a>
    <a href="/examples/jump">试试那处剪辑</a>
    <a href="/studio-assets/studies.html">交互习作</a>
  </div>
  <div class="cine-flow">
    <h2>从简报到成片</h2>
    <div class="steps">
      <div class="step"><div class="n">SCENE 01</div><b>写脚本</b><p>把发布、演示或说明的意图排成带时序的台词，先排练再动笔。</p></div>
      <div class="step"><div class="n">SCENE 02</div><b>动画面</b><p>图形叙事与动态字形，让一个词、一条基线承载画面的变化。</p></div>
      <div class="step"><div class="n">SCENE 03</div><b>配乐剪辑</b><p>本地试听室对齐响度，节奏复查找出最弱的几秒。</p></div>
      <div class="step"><div class="n">SCENE 04</div><b>核对导出</b><p>编码、色彩、剪辑点逐项检查，交出带署名的成片与源码。</p></div>
    </div>
  </div>
</div>

[带声音观看](https://raw.githubusercontent.com/Leonxlnx/cinetic/media/cinetic-v3.1-launch.mp4)（40 秒 · 1080p60）· [字幕](https://github.com/Leonxlnx/cinetic/blob/media/cinetic-v3.1-launch.en.vtt) · [署名信息](https://github.com/Leonxlnx/cinetic/blob/media/cinetic-v3.1-launch.credits.md) · [影片源文件](https://github.com/Leonxlnx/cinetic/releases/download/v3.1.0/Cinetic-3.1-Source.zip)

**3.1 新增** · 把运动镜头装进一个词里，让文字沿路径弯折，并[让每个词卡着你的语音节拍](/studio-assets/phrasing.html)。[动效设计指南](/studio/motion-design)会讲怎么围绕一句话搭起一个场景。

## 安装 Studio

要用上游仓库检出里的版本，把 [`skills/cinetic-studio`](https://github.com/Leonxlnx/cinetic/tree/main/skills/cinetic-studio) 整个复制进你智能体的 skills 目录，文件夹名与内容保持原样。

要用默认分支上的版本，在终端里运行：

```sh
npx skills add Leonxlnx/cinetic --skill cinetic-studio
```

[已发布的下载包](https://github.com/Leonxlnx/cinetic/releases/latest)里有 ZIP 和 `.skill` 文件两种形态，任选一种安装方式即可。

### Codex 与 Claude Code 插件

两个插件都内含 Studio 和 [Cinetic 2 Remotion 工具包](/guides/setup)。新影片请让智能体使用 Cinetic Studio；既有项目可以继续用 `cinetic`。

**Codex CLI** · 在终端里运行以下命令。

```sh
codex plugin marketplace add Leonxlnx/cinetic
codex plugin add cinetic@cinetic
```

**Claude Code** · 在 Claude Code 里逐条运行以下命令。

```text
/plugin marketplace add Leonxlnx/cinetic
/plugin install cinetic@cinetic
```

### 本地渲染

**工具** · 各执导指南可配合你自己的渲染器使用。内置的本地工具依赖 Python 3.10+ 以及带 libx264 和 ffprobe 的 FFmpeg。绘图、音频与复查工具请装进影片项目的 Python 环境：

```sh
python -m pip install numpy scipy skia-python uharfbuzz opencv-python-headless
```

要做[逐帧 Canvas 导出](/studio/tools#export-a-canvas-by-frame)，另装 Python Playwright 和一个本地 Chromium 浏览器。播放交互习作只需要一个浏览器。

[安装细节与首批命令](/guides/studio#start-small) · [阅读技能本体](/studio/skill) · [使用自己的渲染器](/studio/tools) · [更新日志（上游原文）](https://github.com/Leonxlnx/cinetic/blob/main/CHANGELOG.md)

## 3.1 更新内幕

**试试时序编辑器。** 打开已安装 Studio 文件夹里的 <code>assets/phrasing.html</code>，载入一段录音，把每个词拖到波形上方，然后回放。可以复制成 Python 动画，也可以把镜头存成 HTML 文件。本站也托管了一份可直接打开的[时序编辑器](/studio-assets/phrasing.html)。

**再创作这部影片。** [下载项目包](https://github.com/Leonxlnx/cinetic/releases/download/v3.1.0/Cinetic-3.1-Source.zip)，看看十个章节、会动的字母遮罩，以及旁白、配乐、特效各自独立的音轨。从压缩包里的 README 读起。

## 初代 v3 发布影片内幕

[看一分钟的发布影片](https://raw.githubusercontent.com/Leonxlnx/cinetic/media/cinetic-v3-launch.mp4) · [预览图](https://raw.githubusercontent.com/Leonxlnx/cinetic/media/cinetic-v3-launch.gif) · [英文字幕](https://github.com/Leonxlnx/cinetic/blob/media/cinetic-v3-launch.en.vtt) · [署名信息](https://github.com/Leonxlnx/cinetic/blob/media/cinetic-v3-launch.credits.md)

**在 00:46 处换掉一个词。** 在 [Jump 示例](/examples/jump)里，把 `ink = "Cobalt"` 改成 `ink = "Coral"`，先渲染单帧看看色板，再看那个词跳起来、把墨迹洒满页面。

**看懂这段剪辑。** [跟着剪辑地图](/examples/launch)排练文案、逐帧检查交接，或留意画面落到纸面的那一声。想要无缝循环的动画，试试[那四秒循环](/examples/loop)。

## 试试一份简报

> 用 $cinetic-studio 为我们的翻译工具做一部 20 秒的功能影片：展示同一句邀请，写给朋友和写给新客户时会有什么不同。成片要带配乐、音效、署名信息和可改的源文件。

好的剪辑可以让 "Zeit?" 保持不动，而 "Haben Sie" 变成 "Hast du"——观众一眼就看到正式的德语变得亲切了。产品界面只需打开足够长的时间，展示怎么变换语气就行。

> 用 $cinetic-studio 解释为什么我们不是每个月都能看到日食。给我看看月影到底做了什么。答案要在无声状态下也看得明白。

> 用 $cinetic-studio 为我们的页面编辑器做一部发布影片，用宣传册里那条河来演示新的文字环绕功能。

Studio 手头没有参考素材也能开工。有素材的话，告诉智能体该研究哪一段，它会在构建原创画面的同时，比对本地文件里的时序与运动。默认横屏规格为 1920 × 1080、60 fps；想要别的尺寸或时长，在简报里写明即可。

## v3 内幕

| 创作决策 | Studio 交给智能体的工具 |
| --- | --- |
| 文字如何改变画面？ | [图形叙事](/studio/motion-design)，附[八秒习作](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/graphic_study.py)，可在本地修改 |
| 什么先动？ | [发布执导](/studio/launch)和[带时序的脚本排练](/studio/tools#play-the-words-before-there-is-a-movie) |
| 剪辑点前后什么保持不动？ | [字形与运动](/studio/type-and-vfx)，基线、轮廓与间距均有实测 |
| 一个镜头如何变成另一个镜头？ | [八种合成特效](/studio/effects)，附可运行示例、遮罩与时序 |
| 哪段配乐与画面相配？ | [本地试听室](/studio/tools#listen-against-one-picture)，可对齐响度、切换曲目、单看特效 |
| 剪辑在哪里慢了下来？ | [节奏复查](/studio/effects#review-the-weak-seconds)、[并排回放](/studio/tools#compare-two-moments)与[导出检查](/studio/tools#review-a-delivered-file) |

### 看特效动起来

**四个开箱即玩的习作。** 在浏览器里本地打开 [studies.html](/studio-assets/studies.html)：看一幅画落进一句话、一个数字随天色变换、一个缺失的词变成撤销箭头。在 **Stagger** 习作里改一个时序控制，看一个词化作波浪。[逐个剪辑点查看](/guides/studio#open-a-study)，或把文字藏起来，看画面自己在讲什么。

**怎么为一句词找声音？** 打开 [Phrasing](/studio-assets/phrasing.html)，换上你自己的词、字体和录音。把词拖到它的提示点，在同一拍上比较两种时序。可以存成可播放的 HTML 镜头，也可以把 Python 动画带进你的影片。

**哪个蓝看起来更浅？** 看一个词分成两份一模一样的样本，它们背后的颜色互换位置。在检出目录里用本地工具渲染这个[习作](/guides/studio#animate-a-question)，把字体路径换成你自己的无衬线字体。输出落在当前目录的 `out/` 里。

```sh
python skills/cinetic-studio/scripts/graphic_study.py --font "fonts/Medium.ttf" --sheet out/Blue.png --movie out/Blue.mp4
```

**我们决定了什么？** 在 [Threadway](/guides/studio#follow-a-decision) 里，一句对话变成一条决策、一个指向原消息的链接，以及一个指派给 Sam 的跟进事项。换上你自己的字体，试试这段 14 秒的发布影片。

```sh
python skills/cinetic-studio/scripts/launch_study.py --font "fonts/Medium.ttf" --sheet out/Threadway.png --movie out/Threadway.mp4
```

**挑一个转场。** 跑完第一条命令后打开 `out/moves.html`，按 9 看半调穿越转场，用方向键步进到它的中心，看墨迹在哪里保持锐利。

```sh
python skills/cinetic-studio/scripts/fx_preview.py --html out/moves.html
python skills/cinetic-studio/scripts/fx_preview.py --sheet out/FX.png --movie out/FX.mp4
python skills/cinetic-studio/scripts/tempo.py out/FX.mp4 --out out/pace.json --tail 1
```

接着拿 `tempo.py` 分析一段粗剪：把最安静的段落和最热闹的段落放在一起播，在删掉那个停顿之前，先判断观众到底需不需要它。更多实例请[翻阅实战指南](/guides/studio)。

## 参与贡献

运行 `python evals/studio.py` 可对 Studio 的一份隔离副本做测试，覆盖合成器、字形绘制、音频对比、编码与导出复查。加 `--pack cinetic-studio.zip` 可把测试过的文件夹存到新路径。CI 也会检查既有的 Remotion 工具包。[实地测试](/guides/studio-previews#studio-31-field-tests)包含四段粗剪与一种试跑新简报的方法；[发布检查](/guides/release)说明如何在本地构建并校验下载包。

## 许可证

[MIT](https://github.com/Leonxlnx/cinetic/blob/main/LICENSE) © 2026 Leonxlnx。Studio 的声音目录所链接的录音素材各有各的条款，请逐条查看许可，并在影片里带上要求的署名。发布影片及其第三方素材不包含在技能包内。

> 本站为非官方中文翻译，快照自 [Leonxlnx/cinetic](https://github.com/Leonxlnx/cinetic) @ 07e41b2（2027-01-02）。翻译问题以英文原文为准，欢迎在 hub 仓库提 issue。
