---
tagline: "把重复的 UI 模式提炼为共享组件与样式。"
---

<div class="docs-viz-hero">
  <div class="docs-viz-flow">
    <div class="docs-viz-flow-step">
      <span class="docs-viz-flow-num">01</span>
      <span class="docs-viz-flow-name">找到约定</span>
      <span class="docs-viz-flow-hint">定位共享组件、令牌与命名模式。</span>
    </div>
    <div class="docs-viz-flow-step">
      <span class="docs-viz-flow-num">02</span>
      <span class="docs-viz-flow-name">识别真实复用</span>
      <span class="docs-viz-flow-hint">以同一意图至少用过三次的模式。仅凭长得像还不够。</span>
    </div>
    <div class="docs-viz-flow-step">
      <span class="docs-viz-flow-num">03</span>
      <span class="docs-viz-flow-name">构建共享版本</span>
      <span class="docs-viz-flow-hint">定义现有用例需要的变体、取值与状态。</span>
    </div>
    <div class="docs-viz-flow-step docs-viz-flow-step--accent">
      <span class="docs-viz-flow-num">04</span>
      <span class="docs-viz-flow-name">迁移并检查</span>
      <span class="docs-viz-flow-hint">替换重复实现，逐处用例验证外观与行为。不留孤儿代码。</span>
    </div>
  </div>
  <p class="docs-viz-caption">这项技能只提取以相同意图使用三次及以上的东西。两次使用不构成模式，而且迁移总在同一轮里完成。</p>
</div>

> 大多数智能体使用 `/impeccable`。在 Codex 中则使用 `$impeccable`。

当同一套 UI 在多处实现、改动越来越难保持一致时，就用 `extract`。Impeccable 会把这些重复模式收进你的设计系统，并更新它们的既有用例。

设计令牌是一个具名的值，比如操作色或间距档位；共享组件是一块可复用的界面，比如按钮。两者都让你在一处改动、处处生效。

## 试一试

```
/impeccable extract 下单、账户设置和供应商管理里用到的主要按钮。保留它们当前的行为，并遵循我们现有的组件约定。
```

指明要整合的范围，以及应使用的组件库（如果项目里看不出来）。

## 工作原理

- **找到约定**：定位共享组件、令牌与命名模式。如果没有设计系统，先问清可复用代码应该放在哪里。
- **识别真实复用**：寻找以同一意图至少用过三次的模式。仅凭长得像还不够。
- **构建共享版本**：定义现有用例需要的变体、取值与状态，并附上使用指引。
- **迁移并检查**：替换重复的实现，删除无用的代码，并在每处用例验证外观与行为。

提炼示意：下单（核对订单）、账户（保存更改）、供应商（添加供应商）三个界面里同一种主操作，收敛为一个共享的 `<Button variant="primary">`——样式与状态来自同一个组件，每个界面保留自己的文字与动作。日后对该组件的改进能一次惠及三处。

提炼可以涵盖组件、颜色与间距值、文字样式、重复的布局以及动效设置。只复用产品真正需要的。组件应贴合现有用例，不要为想象中的未来需求堆积选项。

## 检查结果

把受影响的界面都试一遍，包括键盘操作，以及适用时的加载、禁用与错误状态。确认旧实现已被替换，而不是与新组件并存。

也审视一下组件的接口：其他开发者能明白该用哪个变体吗？它遵循项目的约定吗？外观相似但行为不同的控件，可能需要保持独立。

用 `document` 为后续设计工作记录视觉系统，或用 `polish` 解决页面里剩余的不一致。
