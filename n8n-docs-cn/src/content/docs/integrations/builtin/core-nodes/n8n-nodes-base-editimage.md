---
title: "编辑图像（Edit Image）"
---


本文介绍 n8n（一个工作流自动化平台）中的 Edit Image 节点，包含使用指引和示例链接。

用 Edit Image 节点处理和编辑图像。

:::note
**依赖**

1. 如果不在 Docker 上运行 n8n，需要安装 [GraphicsMagick](http://www.graphicsmagick.org/README.html)。
2. 需要用 [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点或 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点之类的节点，把图像文件作为数据属性传给 Edit Image 节点。
   :::

## 操作 <a id="operations"></a>

* 为图像添加 **Blur**（模糊）以降低锐度
* 为图像添加 **Border**（边框）
* 把一张图像 **Composite**（合成）到另一张图像上
* **Create**（创建）一张新图像
* **Crop**（裁剪）图像
* 在图像上 **Draw**（绘制）
* **Get Information**（获取图像信息）
* 用 **Multi Step**（多步）对图像执行多个操作
* **Resize**：更改图像尺寸
* **Rotate**（旋转）图像
* 沿 X 或 Y 轴 **Shear**（斜切）图像
* 为图像添加 **Text**（文字）
* 把图像中的某个颜色设为 **Transparent**（透明）

## 节点参数 <a id="node-parameters"></a>

此节点的参数取决于所选的操作。

### Blur 参数 <a id="blur-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Blur**：输入一个数字设置模糊强度，范围 0 到 1000。数字越大，图像越模糊。
* **Sigma**：输入一个数字设置模糊的 sigma 值，范围 0 到 1000。数字越大，图像越模糊。

可选的配置选项参见 [Node options](#node-options)。

### Border 参数 <a id="border-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Border Width**：输入边框宽度。
* **Border Height**：输入边框高度。
* **Border Color**：设置边框颜色。可以输入十六进制值，或点击色块打开取色器。

可选的配置选项参见 [Node options](#node-options)。

### Composite 参数 <a id="composite-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。这张图像是基础图像。
* **Composite Image Property**：输入存储要叠加到 **Property Name** 图像之上的图像的二进制属性名。
* **Operator**：选择合成操作符，决定合成的执行方式。选项包括：
  * **Add**
  * **Atop**
  * **Bumpmap**
  * **Copy**
  * **Copy Black**
  * **Copy Blue**
  * **Copy Cyan**
  * **Copy Green**
  * **Copy Magenta**
  * **Copy Opacity**
  * **Copy Red**
  * **Copy Yellow**
  * **Difference**
  * **Divide**
  * **In**
  * **Minus**
  * **Multiply**
  * **Out**
  * **Over**
  * **Plus**
  * **Subtract**
  * **Xor**
* **Position X**：输入合成图像的 x 轴位置（水平）。
* **Position Y**：输入合成图像的 y 轴位置（垂直）。

可选的配置选项参见 [Node options](#node-options)。

### Create 参数 <a id="create-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Background Color**：设置图像背景颜色。可以输入十六进制值，或点击色块打开取色器。
* **Image Width**：输入图像宽度。
* **Image Height**：输入图像高度。

可选的配置选项参见 [Node options](#node-options)。

### Crop 参数 <a id="crop-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Width**：输入要裁剪到的宽度。
* **Height**：输入要裁剪到的高度。
* **Position X**：输入开始裁剪的 x 轴位置（水平）。
* **Position Y**：输入开始裁剪的 y 轴位置（垂直）。

可选的配置选项参见 [Node options](#node-options)。

### Draw 参数 <a id="draw-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Primitive**：选择要绘制的基本图形。可选：
  * **Circle**
  * **Line**
  * **Rectangle**
* **Color**：设置图形颜色。可以输入十六进制值，或点击色块打开取色器。
* **Start Position X**：输入开始绘制的 x 轴位置（水平）。
* **Start Position Y**：输入开始绘制的 y 轴位置（垂直）。
* **End Position X**：输入结束绘制的 x 轴位置（水平）。
* **End Position Y**：输入结束绘制的 y 轴位置（垂直）。
* **Corner Radius**：输入一个数字设置圆角半径。设置后会把所绘制图形的角变成圆角。

可选的配置选项参见 [Node options](#node-options)。

### Get Information 参数 <a id="get-information-parameters"></a>

此操作只需填写存储图像数据的二进制属性的 **Property Name**。

可选的配置选项参见 [Node options](#node-options)。

### Multi Step 参数 <a id="multi-step-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Operations**：添加要多步操作执行的操作，可以使用其他任何操作。

可选的配置选项参见 [Node options](#node-options)。

### Resize 参数 <a id="resize-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Width**：输入图像的新宽度。
* **Height**：输入图像的新高度。
* **Option**：选择调整图像大小的方式。可选：
  * **Ignore Aspect Ratio**：忽略宽高比，完全按输入的高度和宽度调整大小。
  * **Maximum Area**：输入的高度和宽度是图像的最大面积/尺寸。图像保持宽高比，不会超过输入的高度和/或宽度。
  * **Minimum Area**：输入的高度和宽度是图像的最小面积/尺寸。图像保持宽高比，不会小于输入的高度和/或宽度。
  * **Only if Larger**：仅当图像大于输入的宽度和高度时才调整大小。图像保持宽高比。
  * **Only if Smaller**：仅当图像小于输入的宽度和高度时才调整大小。图像保持宽高比。
  * **Percent**：以宽度和高度占原图的百分比来调整图像大小。

可选的配置选项参见 [Node options](#node-options)。

### Rotate 参数 <a id="rotate-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Rotate**：输入旋转图像的角度，范围 -360 到 360。
* **Background Color**：设置图像背景颜色。可以输入十六进制值，或点击色块打开取色器。当旋转角度不是 90 的倍数时，这个颜色用于填充旋转后留下的空白背景；如果 **Rotate** 中填的是 90 的倍数，则不会用到背景颜色。

可选的配置选项参见 [Node options](#node-options)。

### Shear 参数 <a id="shear-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Degrees X**：输入沿 x 轴斜切的角度。
* **Degrees Y**：输入沿 y 轴斜切的角度。

可选的配置选项参见 [Node options](#node-options)。

### Text 参数 <a id="text-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Text**：输入要写到图像上的文字。
* **Font Size**：选择文字的字号。
* **Font Color**：设置字体颜色。可以输入十六进制值，或点击色块打开取色器。
* **Position X**：输入文字开始的 x 轴位置（水平）。
* **Position Y**：输入文字开始的 y 轴位置（垂直）。
* **Max Line Length**：输入一行在换行前允许的最大字符数。

可选的配置选项参见 [Node options](#node-options)。

### Transparent 参数 <a id="transparent-parameters"></a>

* **Property Name**：输入存储图像数据的二进制属性名。
* **Color**：设置要设为透明的颜色。可以输入十六进制值，或点击色块打开取色器。

可选的配置选项参见 [Node options](#node-options)。

## 节点选项 <a id="node-options"></a>

* **File Name**：输入输出文件的文件名。
* **Format**：选择输出文件的图像格式。可选：
  * **bmp**
  * **gif**
  * **jpeg**
  * **png**
  * **tiff**
  * **WebP**

**Text** 操作还包含 **Font Name or ID** 选项。从下拉列表中选择文字字体，或用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Edit Image 节点的集成模板](https://n8n.io/integrations/edit-image)或[搜索全部模板](https://n8n.io/workflows/)
