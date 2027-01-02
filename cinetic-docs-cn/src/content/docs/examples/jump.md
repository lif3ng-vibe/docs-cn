---
title: "让词跳起来"
---

# 让词跳起来

在 [Cinetic v3 影片](https://raw.githubusercontent.com/Leonxlnx/cinetic/media/cinetic-v3-launch.mp4)里，一条下划线在最后一个词的重量下弯了下去。看 **j** 上的那个点。它在字母离开页面片刻之后才离开，划出一道更高的弧线，并带下一整片墨迹。

在 00:46，剪辑师换掉了一个词。在 [ink.py](https://github.com/Leonxlnx/cinetic/blob/main/examples/jump/ink.py) 里试试这处剪辑。

```python
ink = "Coral"
```

| Cobalt | Coral | Lagoon |
| :---: | :---: | :---: |
| ![蓝色墨迹带着橘色水珠](/media/examples/jump/cobalt.webp) | ![红色墨迹带着紫色水珠](/media/examples/jump/coral.webp) | ![青绿色墨迹带着粉色水珠](/media/examples/jump/lagoon.webp) |

## 从一帧开始

在仓库根目录下操作，使用 Python 3.10+ 环境。美术图案和字母轮廓都是本地的。

```sh
python -m pip install numpy skia-python opencv-python-headless
python examples/jump/ink.py --frame 270
```

不做修改的文件会在当前目录产出 `Cobalt-270.png`。做了上面的改动后，结果就是 `Coral-270.png`。想不改动文件就试第三种墨色，可以运行 `python examples/jump/ink.py --ink Lagoon --frame 270`。

## 渲染五秒

只要 PATH 上有 FFmpeg 和 libx264，去掉 `--frame` 再运行一次这个示例。

```sh
python examples/jump/ink.py --output out/Jump.mp4
```

这会产出 300 帧无声画面，1920 × 1080、60 fps。[Studio 渲染器](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/stage.py)会在撞击前后额外采样一些姿态，让运动更顺滑。每次渲染都换一个新的输出文件名。影片会加上它自己的镜头运动、转场、配乐和音效。

## 看看落地

- 第 80 帧：下划线把字母推出页面。
- 对比第 224 帧和第 225 帧。词在撞击前一刻被压扁了。墨水砸在纸面上的声音，你会放在哪里？
- 第 270 帧：检查印迹的边缘。在 [spring.py](https://github.com/Leonxlnx/cinetic/blob/main/examples/jump/spring.py) 里，每个色板的六种颜色从阴影排到高光，随后是给水珠的两个点缀色。试试只调换最后那两个值。

这里的第 225 帧对应[完整影片](/examples/launch)的第 850 帧。示例中的所有帧都从零开始编号。[轮廓数据](https://github.com/Leonxlnx/cinetic/blob/main/examples/jump/print.json)取自 [Hanken Grotesk](https://github.com/google/fonts/tree/main/ofl/hankengrotesk)。动画不需要安装字体，也不需要访问网络。
