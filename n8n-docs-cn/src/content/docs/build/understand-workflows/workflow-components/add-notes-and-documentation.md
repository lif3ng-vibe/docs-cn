---
title: "添加注释与文档"
description: "用便签为工作流做标注。"
---


用便签为工作流做标注。

便签（sticky note）让你能为工作流添加标注和评论。

n8n 建议在模板工作流[^1]中使用便签，帮助其他用户理解你的工作流。

![一个附带便签的基础工作流](/img/b3RlLnBuZw-example-sticky-note.png)

## 创建便签 <a id="create-a-sticky-note"></a>

便签是一种核心节点。要添加新便签：

1. 打开节点面板。
2. 搜索 `note`。
3. 点击**便签**（Sticky Note）节点。n8n 会在画布上添加一个新便签。

## 编辑便签 <a id="edit-a-sticky-note"></a>

1. 双击要编辑的便签。
2. 撰写你的注释。[这份指南](https://commonmark.org/help/)介绍了如何用 Markdown 格式化文本。n8n 使用的是 [markdown-it](https://github.com/markdown-it/markdown-it)，它实现了 CommonMark 规范。
3. 点击便签以外的区域，或按 `Esc`，即可停止编辑。

## 更改颜色 <a id="change-the-color"></a>

要更改便签颜色：

1. 将鼠标悬停在便签上。
2. 选择**更改颜色**（Change color）<img src="/img/9sb3IucG5n-change-color.png" alt="更改便签颜色图标" data-size="line">。
3. 从七种预设颜色中选择，或点击彩虹渐变按钮自定义颜色。

![颜色选择器，显示预设颜色与自定义颜色按钮](/img/3Zlci5wbmc-color-picker-popover.png)

### 自定义颜色 <a id="custom-colors"></a>

除了七种预设颜色，你还可以为便签选择任意自定义颜色：

1. 点击带彩虹渐变和加号图标的按钮。
2. 用取色器选择想要的颜色，或输入十六进制颜色代码（例如 `#FF5733`）。
3. 点击**应用**（Apply）设置颜色。

n8n 会自动保存你最近使用的自定义颜色（最多八个），并显示在取色器中方便快速选用。

自定义颜色带有随主题自适应的边框，会在浅色和深色模式下自动调整，以保证最佳可见性。

## 便签定位 <a id="sticky-note-positioning"></a>

你可以：

* 把便签拖到画布上的任意位置。
* 把便签拖到节点后方。你可以借此在视觉上对节点进行分组。
* 通过悬停在便签边缘并拖动来调整其大小。
* 更改颜色：选择**选项**（Options）菜单<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项图标" data-size="line">打开颜色选择器。

## 用 Markdown 书写 <a id="writing-in-markdown"></a>

便签支持 Markdown 格式。本节介绍一些常用写法。

```
The text in double asterisks will be **bold**

The text in single asterisks will be *italic*

Use # to indicate headings:
# This is a top-level heading <a id="this-is-a-top-level-heading"></a>
## This is a sub-heading <a id="this-is-a-sub-heading"></a>
### This is a smaller sub-heading <a id="this-is-a-smaller-sub-heading"></a>

You can add links:
[Example](https://example.com/)

Create lists with asterisks:

* Item one
* Item two

Or created ordered lists with numbers:

1. Item one
2. Item two
```

更详细的指南请参考 [CommonMark 的帮助文档](https://commonmark.org/help/)。n8n 使用的是 [markdown-it](https://github.com/markdown-it/markdown-it)，它实现了 CommonMark 规范。

## 让图片全宽显示 <a id="make-images-full-width"></a>

在文件名后追加 `#full-width`，可以强制图片占满便签的 100% 宽度：

```markdown
![Source example](https://<IMAGE-URL>/<IMAGE-NAME>.png#full-width)
```

## 嵌入 YouTube 视频 <a id="embed-a-youtube-video"></a>

要在便签中显示 YouTube 视频，请使用 `@[youtube](<video-id>)` 指令并填入视频 ID。要使其生效，视频创建者必须允许嵌入。

例如：

```markdown
@[youtube](ZCuL2e4zC_4)
```

要嵌入你自己的视频，请复制上述语法，并把 `ZCuL2e4zC_4` 替换为你的视频 ID。YouTube 视频 ID 就是 YouTube URL 中 `v=` 之后的那串字符。

关于可以添加到工作流的其他元素，请参见[工作流组件](/build/understand-workflows/workflow-components/)。

## 相关资源

* [工作流组件](/build/understand-workflows/workflow-components/)
* [使用节点](/build/understand-workflows/workflow-components/work-with-nodes/)
* [连接节点](/build/understand-workflows/workflow-components/connect-nodes-together/)
* [画布分组](/build/understand-workflows/workflow-components/canvas-groups/)
* [查找工作流 ID](/build/understand-workflows/workflow-components/find-your-workflow-id/)

[^1]: n8n 模板是由 n8n 和社区成员预先构建好的工作流，你可以将其导入自己的 n8n 实例。使用模板时，你可能需要填入凭据，并根据需要调整配置。
