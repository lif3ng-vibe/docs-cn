---
title: "换一张封面"
---

# 换一张封面

改掉 [cover.py](https://github.com/Leonxlnx/cinetic/blob/main/examples/loop/cover.py) 里的一行，就能换掉一张唱片及其封套上的美术图案。这段四秒的动画每一轮都会回到起始姿态。想了解 Cinetic v3 影片里的墨色剪辑，请看 [Jump 示例](/examples/jump)。

签出本仓库后，只要 PATH 上有 Python 3.10+ 和带 libx264 的 FFmpeg，就从仓库根目录运行这些命令。请使用你项目自己的 Python 环境。

```sh
python -m pip install numpy skia-python opencv-python-headless
python examples/loop/cover.py
```

你会在当前目录得到 `Bloom.mp4`。把 `cover = "Bloom"` 改成 `cover = "Ripple"` 或 `cover = "Orbit"`，再运行一次脚本。已有文件会被保留。每一条都是 60 fps 的无声 1920 × 1080 循环。

| Bloom | Ripple | Orbit |
| :---: | :---: | :---: |
| ![粉色底上的橙色花朵](/media/examples/loop/bloom.svg) | ![蓝色波浪上的珊瑚色圆环](/media/examples/loop/ripple.svg) | ![带着红色轨道的黄色行星](/media/examples/loop/orbit.svg) |

[绘图代码](https://github.com/Leonxlnx/cinetic/blob/main/examples/loop/artwork.py)读取三份本地 SVG，并根据时间计算出一个姿态。在唱片与封套分开的期间，它会切换绘制顺序，让碟片出去时能走在前面，回来时又隐没到印迹后面。随附的 [Studio 舞台](https://github.com/Leonxlnx/cinetic/blob/main/skills/cinetic-studio/scripts/stage.py)对运动采样并编码出结果。

三幅设计都是为虚构唱片 *Loop* 绘制的原创插画。美术图案包含以 [Space Grotesk](https://github.com/floriankarsten/space-grotesk) 排版的描边字形绘制（lettering）。渲染时不需要任何字体文件，也不发出任何网络请求。
