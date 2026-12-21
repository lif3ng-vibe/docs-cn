---
tagline: "把想法变成一份可以直接开工的设计简报。"
---

<div class="docs-viz-hero">
  <div class="docs-viz-file">
    <div class="docs-viz-file-header">
      <span class="docs-viz-file-name">brief.md</span>
      <span class="docs-viz-file-status">已确认简报示例</span>
    </div>
    <div class="docs-viz-file-body">
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">任务</span>
        <span class="docs-viz-file-v">帮订阅者减少邮件，同时不丢掉他们想要的更新。</span>
      </div>
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">方向</span>
        <span class="docs-viz-file-v">单页同时展示主题与频率，配一个保存操作。</span>
      </div>
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">保留</span>
        <span class="docs-viz-file-v">一个同样清晰的退订全部邮件的选项。</span>
      </div>
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">覆盖</span>
        <span class="docs-viz-file-v">当前选择、保存、保存失败与确认。出错后保留已选内容。</span>
      </div>
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">仍待补充</span>
        <span class="docs-viz-file-v">真实的主题名称与可选的发送频率。</span>
      </div>
    </div>
    <div class="docs-viz-file-footer">准备好之后，让 Impeccable 依据它开始构建。</div>
  </div>
  <p class="docs-viz-caption">简报示例：最初的请求「让人们能少收些邮件」变成一份具体的计划，包含方向与仍待决定的事项。真实简报的篇幅取决于任务。</p>
</div>

> 大多数智能体使用 `/impeccable`。在 Codex 中则使用 `$impeccable`。

当你知道想做什么、但还需要理清它该怎么运作时，用 `shape`。Impeccable 帮你定义任务、探索方向，并在写代码之前敲定一份简报。

你不需要一份写完的规格说明，也不需要设计词汇。带上想法，以及你对使用者的了解即可。

## 试一试

```
/impeccable shape 一个邮件偏好设置页。订阅者应当能少收邮件，而不必退订所有内容。
```

附上问题是什么、谁会遇到，以及任何必须保留的东西。Impeccable 会复用项目与对话中已有的上下文。

## 工作原理

- **澄清任务**：围绕受众、处境与期望结果问几个相关问题。答案留下重要空缺时会继续追问。
- **划定边界**：确定内容、相关状态、范围与约束。标明构建者不能擅自发明或更改什么。
- **选定方向**：在结构与交互仍然开放的地方进行探索。对全新的界面或视觉识别的更换，会和你一起理清视觉方向。
- **确认简报**：记下各项决策，请你核正，然后在实现之前停下。

任务已定型时，简报可以只有几条要点；复杂流程则可以是一份更完整的文档。它记录构建者需要的各种选择，包括交互与布局意图，但不规定每一个 CSS 值。

## 接下来会怎样

读一遍简报里关于你的用户、范围与约束的假设。凡是会把构建带偏的地方都要纠正。

shape 以确认的简报收尾。准备好之后，让 Impeccable 依据它开始构建，或把它带进别的实现工作流。已确认的回答会延续下去，你不必把需求澄清的对话重来一遍。

### 能在一次请求里既规划又构建吗？

可以。在一条普通的 Impeccable 请求里描述你想做的东西。它的 New work 工作流会先做需求澄清与设计方向，再进入实现。想停在规划阶段，就用 `shape`。
