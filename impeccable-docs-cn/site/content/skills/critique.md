---
tagline: "找出拖累设计的地方，以及该先改进什么。"
---

<div class="docs-viz-hero">
  <div class="docs-viz-report">
    <div class="docs-viz-report-head">
      <div>
        <div class="docs-viz-report-title">/impeccable critique 结账页</div>
        <div class="docs-viz-report-target">src/checkout/**</div>
      </div>
      <div class="docs-viz-report-score">
        <span class="docs-viz-report-score-num">2.8</span>
        <span class="docs-viz-report-score-out">/ 4</span>
      </div>
    </div>
    <div class="docs-viz-report-dims">
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">任务引导</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill docs-viz-report-dim-fill--warn" style="width:50%"></span></span>
        <span class="docs-viz-report-dim-score">2 / 4</span>
      </div>
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">信息层级</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill docs-viz-report-dim-fill--warn" style="width:50%"></span></span>
        <span class="docs-viz-report-dim-score">2 / 4</span>
      </div>
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">一致性</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill" style="width:75%"></span></span>
        <span class="docs-viz-report-dim-score">3 / 4</span>
      </div>
      <div class="docs-viz-report-dim">
        <span class="docs-viz-report-dim-name">容错防错</span>
        <span class="docs-viz-report-dim-bar"><span class="docs-viz-report-dim-fill" style="width:75%"></span></span>
        <span class="docs-viz-report-dim-score">3 / 4</span>
      </div>
    </div>
    <div class="docs-viz-report-issues">
      <span class="docs-viz-report-sev docs-viz-report-sev--p0">P0<span class="docs-viz-report-sev-n">1</span></span>
      <span class="docs-viz-report-sev docs-viz-report-sev--p1">P1<span class="docs-viz-report-sev-n">2</span></span>
      <span class="docs-viz-report-sev docs-viz-report-sev--p2">P2<span class="docs-viz-report-sev-n">3</span></span>
    </div>
  </div>
  <p class="docs-viz-caption">示意报告：可用性检查按 0 到 4 打分，发现按优先级列出。critique 只评审并给建议——保留什么、修什么、往哪走，由你决定。</p>
</div>

> 大多数智能体使用 `/impeccable`。在 Codex 中则使用 `$impeccable`。

当页面显得平庸、令人困惑或难以使用，而你又说不上来为什么时，就用 `critique`。Impeccable 会评审设计、解释问题，并建议从哪里入手。工作还没成型时也可以用；说明哪些部分尚未完成，评审才有正确的语境。

## 试一试

```
/impeccable critique 结账页
```

把页面或流程说具体。如果主任务不显然，就一并说明：「顾客付款前需要核对总额。」

**问题所在**

订单摘要里只放了一个「立即支付」按钮，总额 · $48.00 缩在角落。

**建议的修复**

订单摘要把总额放到第一行，支付按钮文字带上金额：「支付 $48.00」。

发现示意：支付按钮抢在总额之前吸引了注意。把总额放到前面，并把金额显示在按钮上。critique 只给出建议，改不改由你决定。

## 工作原理

Impeccable 把设计评审与针对已知反模式的自动检查结合起来。它会读源码，在浏览器工具可用时还会检查渲染后的页面。报告会说明检查了哪些内容，并包含：

- **设计质量**：页面哪些地方显得有意图、平庸或不一致。
- **可用性**：页面引导用户完成任务的清晰程度，附评分与理由。
- **多重视角**：模拟走查，提示哪些地方值得找真实用户验证。
- **优先级**：要保留的优点、要修复的问题，以及可能改变方向的疑问。

## 落实发现

critique 不会改动设计。

读完优先问题，回答影响工作的疑问，然后提出你想要的修复：

```
把总额移到支付按钮上方，并在按钮文字里带上金额。结账流程其余部分保持不变。
```

想要更全面的精修，就用 `polish`；杂物太多或动作互相打架，就用 `distill`；要排查实现质量，就用 `audit`。

## 评分与已保存的评审

可用性检查按 0 到 4 打分。不适用的检查标记为 `n/a`，总分相应调整。读一读评分背后的理由，判断哪些对你的页面最重要。

Impeccable 会把报告保存在 `.impeccable/critique/` 下。后续评审可以引用这份历史，polish 也能直接取用当前的优先发现，无需复制粘贴。如果页面变化很大，请先重新跑一次 critique，再依赖旧发现。
