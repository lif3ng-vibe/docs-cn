---
title: "Cinetic v3 发布影片内幕"
---

# Cinetic v3 发布影片内幕

[带声音观看](https://raw.githubusercontent.com/Leonxlnx/cinetic/media/cinetic-v3-launch.mp4) · [换一种墨色](/examples/jump) · [英文字幕](https://github.com/Leonxlnx/cinetic/blob/media/cinetic-v3-launch.en.vtt) · [署名信息](https://github.com/Leonxlnx/cinetic/blob/media/cinetic-v3-launch.credits.md)

在 00:27 处看 **1,200** 的最后一个零。其他数字都离开时，它留在了原地。这个零先变成 *Or an explainer* 里的 **O**，又在月亮掠过时变成太阳的边缘。三个场景共用同一个形状。

这部影片使用 [Cinetic Studio](/studio/skill)，配以原创动效设计，以及从早期项目中选取的无声片段。[剪辑地图](https://github.com/Leonxlnx/cinetic/blob/main/examples/launch/edit.json)标出画面里的 67 处变化，并划出 27 个阅读窗口。[对照清单](https://github.com/Leonxlnx/cinetic/blob/main/examples/launch/contact.json)把其中 64 个视觉事件与声音配成对。帧从零开始编号，每个阅读窗口的终点不计在内。

## 排练文字

签出本仓库后，在根目录下用 Python 3.10 或更高版本运行下面的命令。这一步无需下载影片就能完成。

```sh
python skills/cinetic-studio/scripts/review.py --plan examples/launch/edit.json --name "Cinetic v3" --fps 60 --seconds 60 --html --out out/timing
```

打开 `out/timing/index.html`，完整播放一遍。播到一半时，你能把发布影片和功能演示、更新影片、说明影片区分开吗？接下来再对照画面检查。这里的阅读时间衡量的是一句完整可见的时刻。一句话的开头可能早得多就能读清，提示词被逐字敲出的那段就是如此。

## 检查六个决定

| 时间 | 该跟着看什么 | 换一部影片时怎么试 |
| --- | --- | --- |
| 00:03.33 | 地球占住四幅画面排布的左上角。更多行进入时，最初的四幅仍聚在一起。 | 在加入第二张图之前，先决定视线该落在哪里。让每个格子里都有动作在走。 |
| 00:14.17 | 词在第 850 帧落地。墨迹在字母四周晕开。 | 在第 224、225、230 帧[渲染 Jump 示例](/examples/jump)。逐个对比剪影。 |
| 00:19.87 | 一条河流遇上一行文字。基线顺着它的轮廓走。 | 把设计里一条真实的边界做成动画。在特征变清晰的过程中保持镜头不动。 |
| 00:27.75 | 最后那个零开始被读作一个字母。 | 对齐内轮廓和圆心。检查中间帧里字重有没有跳变。 |
| 00:40.42 | 冰面碎裂，炉头蹿起火苗，一支霓虹灯管落进水里。三块画面变成波形上方的一条横带。 | 给这些声音安排不同的方位。闭着眼听，再核对耳朵和眼睛是否一致。 |
| 00:46.63 | `Coral` 一词完整成形。一波新墨迹流过同一副印迹。 | 同时渲染两种色板，让第二种透过第一种显现。保持文字不动。 |

## 检查成片里的帧

把这份 [60 秒的 MP4](https://github.com/Leonxlnx/cinetic/releases/download/v3.0.0/cinetic-v3-launch.mp4) 保存为仓库根目录下的 `cinetic-v3-launch.mp4`。[装好工具](/#rendering-locally)之后，运行下面的命令并打开 `out/review/index.html`。影片文件要留在原处，复查页才能播放它。

```sh
python skills/cinetic-studio/scripts/review.py cinetic-v3-launch.mp4 --fps 60 --seconds 60 --size 1920x1080 --web --strict-cadence --launch --edit examples/launch/edit.json --cues examples/launch/contact.json --frame 214 850 1192 1665 2425 2550 2798 3479 --radius 4 --html --out out/review
```

在一个声音提示点的前后各试几帧附近的画面。成品混音里的一个峰值可能属于另一层。去听那个起音，再顺着找出造成它的形状。

想构建新的转场，从[特效指南](/studio/effects)入手。配乐、人声、实拍素材和品牌美术都与可复用的 Studio 文件夹分开存放。
