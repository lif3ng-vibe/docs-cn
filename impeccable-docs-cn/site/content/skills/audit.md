---
tagline: "找出实现问题，并为修复排定优先级。"
---

<div class="docs-viz-hero">
  <div class="docs-viz-report">
    <div class="docs-viz-report-head">
      <div>
        <div class="docs-viz-report-title">/impeccable audit 结账流程</div>
        <div class="docs-viz-report-target">src/checkout/**</div>
      </div>
      <div class="docs-viz-report-score">
        <span class="docs-viz-report-score-num">13</span>
        <span class="docs-viz-report-score-out">/ 20</span>
      </div>
    </div>
    <div class="docs-viz-report-dims">
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">无障碍</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill docs-viz-report-dim-fill--fail" style="width:50%"></span></span>
        <span class="docs-viz-report-dim-score">2 / 4</span>
      </div>
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">性能</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill" style="width:75%"></span></span>
        <span class="docs-viz-report-dim-score">3 / 4</span>
      </div>
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">主题</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill docs-viz-report-dim-fill--warn" style="width:62%"></span></span>
        <span class="docs-viz-report-dim-score">2.5 / 4</span>
      </div>
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">响应式表现</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill" style="width:75%"></span></span>
        <span class="docs-viz-report-dim-score">3 / 4</span>
      </div>
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">实现完整性</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill docs-viz-report-dim-fill--warn" style="width:70%"></span></span>
        <span class="docs-viz-report-dim-score">2.8 / 4</span>
      </div>
    </div>
    <div class="docs-viz-report-issues">
      <span class="docs-viz-report-sev docs-viz-report-sev--p0">P0<span class="docs-viz-report-sev-n">1</span></span>
      <span class="docs-viz-report-sev docs-viz-report-sev--p1">P1<span class="docs-viz-report-sev-n">3</span></span>
      <span class="docs-viz-report-sev docs-viz-report-sev--p2">P2<span class="docs-viz-report-sev-n">5</span></span>
      <span class="docs-viz-report-sev docs-viz-report-sev--p3">P3<span class="docs-viz-report-sev-n">7</span></span>
    </div>
  </div>
  <p class="docs-viz-caption">五个 Web 方面按 0 到 4 打分，总分 20；每条发现按 P0（阻断）到 P3（打磨）分级。audit 只记录，不修复。把发现分流给 <code>/impeccable harden</code>、<code>/impeccable optimize</code> 或 <code>/impeccable polish</code>。</p>
</div>

> 大多数智能体使用 `/impeccable`。在 Codex 中则使用 `$impeccable`。

用 `audit` 检查界面在实际使用中是否站得住脚：人们能用键盘导航吗？深色模式下可读吗？在手机上能完成任务吗？Impeccable 会检视实现，并返回按严重程度排序的报告。

它不会改动代码。

## 试一试

```
/impeccable audit 结账流程
```

指明页面、组件或流程。在发布前、大改动之后，或怀疑存在质量问题时运行。

## 工作原理

对 Web 项目，报告覆盖五个方面：

- **无障碍**：标签、对比度、语义与键盘可及性。
- **性能**：加载、渲染、动画与多余的开销。
- **主题**：令牌保持一致，并支持项目的各套主题。
- **响应式表现**：布局、触控目标与不同屏幕尺寸下的可用性。
- **实现完整性**：反复出现的不一致，以及经验证的反模式发现。

每条发现都会说明问题出现在哪里、对使用页面的人有什么影响，以及如何修复。例如：

> **P1 · 支付按钮没有可见的键盘焦点**
> 按 Tab 能到达按钮，却看不出它已被选中。添加可见的焦点状态，并在完整支付流程里检查一遍。

这是一条示意用的发现，并非真实审计记录的输出。

## 先修最严重的问题

| 优先级 | 含义 | 何时修复 |
|---|---|---|
| P0 · 阻断 | 用户无法完成任务 | 立即修复 |
| P1 · 重大 | 显著困难，或无障碍方面的失败 | 发布前 |
| P2 · 次要 | 存在可行替代方案的问题 | 下一轮改进时 |
| P3 · 打磨 | 对使用影响很小的小问题 | 排在更高优先级之后 |

让 Impeccable 处理这些发现，或按它建议的命令操作。`harden` 负责补齐缺失状态与边界情况，`optimize` 处理性能，`polish` 精修现有体验。修完再跑一次 audit 验证。

### 评分方式

每个 Web 方面按 0 到 4 打分，总分 20。总分概括整体评估；具体发现才告诉你需要注意什么。总分再高，也可能藏着阻断性问题。

### 审计 iOS 或 Android 应用

当项目上下文识别出原生应用时，audit 会采用平台专属检查，包括读屏器、文本缩放、触控目标与平台惯例。Web 检测器不会在原生界面上运行。

想获得关于设计清晰度、层级或性格的反馈，就用 `critique`。
