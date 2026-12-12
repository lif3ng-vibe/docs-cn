---
tagline: "给 Impeccable 提供为你的项目做设计所需的上下文。"
---

<div class="docs-viz-hero">
  <div class="docs-viz-file">
    <div class="docs-viz-file-header">
      <span class="docs-viz-file-name">PRODUCT.md</span>
      <span class="docs-viz-file-status">示例摘录</span>
    </div>
    <div class="docs-viz-file-body">
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">用户</span>
        <span class="docs-viz-file-v">咖啡馆经理，常在两班之间用手机补订物料。</span>
      </div>
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">目的</span>
        <span class="docs-viz-file-v">帮他们复购常用订单、调整数量，并看到货时间。</span>
      </div>
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">约束</span>
        <span class="docs-viz-file-v">到货日期取决于所选供应商。在结账前显示日期。</span>
      </div>
      <div class="docs-viz-file-row">
        <span class="docs-viz-file-k">手头证据</span>
        <span class="docs-viz-file-v">已有的产品照片与供应商时间表。暂无顾客评价。</span>
      </div>
    </div>
    <div class="docs-viz-file-footer">此为虚构示例，并非必需的文件模板。</div>
  </div>
  <p class="docs-viz-caption">具体的上下文会改变设计简报：常用的品项、快速调整数量，以及一个找得到的到货日期。</p>
</div>

> 大多数智能体使用 `/impeccable`。在 Codex 中则使用 `$impeccable`。

初次在项目里配置 Impeccable 时，或重要的产品上下文发生变化时，运行 `init`。它会把产品服务谁、他们要做什么、后续工作必须保留什么，保存到 `PRODUCT.md`。

缺失或含糊的上下文会导致千篇一律的结果。一份有用的产品记录能帮 Impeccable 为你的用户做决策，包括那些只看代码学不到的细节。

## 试一试

```
/impeccable init
```

Impeccable 会先通读项目。你只需填补空缺、确认它的推断；无需提前准备设计简报。

## 工作原理

- **阅读项目**：先看产品文档、功能、代码和现有素材，然后再提问。
- **确认要点**：询问受众及其处境、产品的目的，以及任何重要约束。相关问题会放在一起问。
- **保存上下文**：把达成一致的事实写入 `PRODUCT.md`，并清楚标注未决的决定。
- **准备下一步**：记录相关的工作流偏好，在适用时配置 Live Mode，并建议一个合适的切入点。

产品上下文与视觉设计是分开的。init 记录产品需求与既有的品牌承诺，不会挑选新配色，也不写 `DESIGN.md`。要记录已有的视觉体系用 `document`；要开启新的设计工作，描述你想构建的东西即可。

### 除 PRODUCT.md 外，setup 还会改什么？

图像生成可用时，Impeccable 可能会问：新设计工作是先出视觉稿，还是直接写代码。这会设为项目默认值；单次会话里可在设计选择器中切换（视觉稿先行（comp 主导）与直接构建（代码主导）两种方式）。要用视觉稿，请通过你的编程工具或 OpenAI API key [启用图像生成](/docs-cn/impeccable/docs/image-generation)。

对已有的可运行 Web 项目，init 还能顺手准备 Live Mode 的配置。已有配置会保留。原生应用与尚无法运行的项目会跳过这一步。

## 检查结果

读一遍 `PRODUCT.md`。纠正 Impeccable 误解的地方，确保不确定的事实仍标记为未决。把缺失的证据明确写出来，让后续工作知道有哪些可依凭。

如果文件已存在，带着变化重新运行 `init`。它应当只更新这些上下文，而不重开已定的决策。你也可以自己动手编辑该文件。

接着用 `shape` 做规划、用 `critique` 评审现有页面，或用 Live Mode 直观地探索改动。项目文件如何协作见[上下文文件](/docs-cn/impeccable/docs/context)。
