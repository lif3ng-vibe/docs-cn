---
tagline: "指向你的页面，探索各种变体，留下你喜欢的那个。"
---
<div class="docs-live-callout">
  <span class="docs-live-callout-icon" aria-hidden="true">▸</span>
  <span class="docs-live-callout-text">想看实际效果和动画演示，去 <a href="/docs-cn/impeccable/live-mode">/live-mode</a>。本页是命令运行时你的 AI 宿主（harness）所读内容的参考。</span>
</div>

<div class="docs-live-callout">
  <span class="docs-live-callout-icon" aria-hidden="true">▸</span>
  <span class="docs-live-callout-text"><strong>Live Mode 处于 beta 阶段</strong>。可以放心试用，但少见的项目配置可能仍需排障。</span>
</div>

<div class="docs-viz-hero docs-viz-hero--plain">
  <div class="docs-viz-live-frame">
    <div class="docs-viz-live-chrome">
      <span class="docs-viz-live-dot"></span>
      <span class="docs-viz-live-dot"></span>
      <span class="docs-viz-live-dot"></span>
      <span class="docs-viz-live-url">localhost:3000</span>
    </div>
    <div class="docs-viz-live-stage docs-viz-live-stage--tall">
      <div class="docs-viz-live-target">
        <span class="docs-viz-live-kicker">No. 04</span>
        <h3 class="docs-viz-live-title">信件，<em>偶尔</em>。</h3>
        <p class="docs-viz-live-body">来自编辑的明信片，大约每月一封。没有跟踪像素，没有"近来可好"式的寒暄。</p>
        <button class="docs-viz-live-btn" type="button">给我也来一封</button>
      </div>
      <div class="docs-viz-live-outline" aria-hidden="true"></div>
      <div class="docs-viz-live-ctx" aria-hidden="true">
        <button class="docs-viz-live-ctx-nav" type="button" aria-label="上一个">‹</button>
        <span class="docs-viz-live-ctx-counter">2 / 3</span>
        <button class="docs-viz-live-ctx-nav" type="button" aria-label="下一个">›</button>
        <span class="docs-viz-live-ctx-divider"></span>
        <button class="docs-viz-live-ctx-accept" type="button">Accept</button>
      </div>
      <div class="docs-viz-live-gbar" aria-hidden="true">
        <span class="docs-viz-live-gbar-brand">/</span>
        <span class="docs-viz-live-gbar-btn is-active">Pick</span>
        <span class="docs-viz-live-gbar-divider"></span>
        <span class="docs-viz-live-gbar-x">✕</span>
      </div>
    </div>
  </div>
  <p class="docs-viz-caption">Live Mode 进行中：picker 给你选中的元素描边，上下文条显示当前是第几个变体，全局条钉在底部。在这里点 Accept，就会把变体 2 写回源码。</p>
</div>


> 大多数智能体使用 `/impeccable`。在 Codex 中则使用 `$impeccable`。

想在运行中的网站上以可视方式工作时，用 `live`。选中元素、描述改动、在页面里比较备选方案。也可以通过 Steer 给智能体一个整页方向。

Live Mode 处于 beta 阶段。可以放心试用，但少见的项目配置可能仍需排障。

## 试一试

在你的智能体聊天里运行：

```
/impeccable live
```

Impeccable 会带着 Live Mode 控件打开你的站点。首次设置可能需要配置与你项目的连接。在浏览器里操作时，请保持智能体会话处于活动状态。

已经清楚要改哪个元素、往哪个方向改？用 `generate` 直接在智能体聊天里发起同样的比较：

```
/impeccable generate 价格卡片的 3 个大胆变体
```

Impeccable 会找到该元素并为你备好备选方案。想边浏览边挑选、标注或引导，用 `live`。

## 工作原理

- **挑选并描述**：选中想改的部分。写一句请求，选择一个动作（如 `layout` 或 `bolder`），或加上批注与笔迹来表达你的意思。
- **比较变体**：选择想要的数量，按下 Generate variants 箭头。默认为所选内容生成三个备选，可在页面中逐一循环查看。
- **调整结果**：利用变体附带的控件微调密度、强调等特质，无需再跑一轮生成。
- **保留或放弃**：选 Accept 把变体写入源码；放弃整组则恢复原来的选中项。

变体默认保留你的品牌个性。它们可以在层级、布局、密度或配色使用上各有不同，同时看上去仍是同一个产品。想跳出这一个性时，请明确要求重设计。

即使没有 `DESIGN.md`，现有代码也是有用的上下文。用 `document` 记录视觉体系有助于把这些选择明示出来；`init` 则保存其背后的产品上下文。

## 用 Steer 超越单个元素

用 Steer 给出整页方向，例如「让配送信息在这页里更容易找到」。请求可以打字，也可以语音。智能体直接在页面上工作，无需先选中元素，也无需先生成一组变体。

Live Mode 也支持插入新元素、直接编辑文字，然后再应用到源码。分步教程会带你走一遍核心的挑选与比较流程。

### Live Mode 需要什么样的项目？

Live Mode 适用于运行中的开发服务器上的网页或本地静态 HTML。支持常见框架，包括基于 Vite 的应用、Next.js、SvelteKit、Astro 与 Nuxt。它不会附着到原生 iOS 或 Android 界面。

如果内容安全策略（CSP）阻止控件加载，首次设置会说明需要的改动，并在修改前征求你的同意。请打开你应用的 URL，而不是本地辅助服务器的地址。

### 接受一个变体时会发生什么？

Accept 会把选中的版本及其参数选择保留进项目源码。Impeccable 会移除临时预览代码，并把结果融入周边实现。

当页面由其他文件生成时，改动需要落到真正的源文件上。请按源映射提示操作，不要把改动硬塞进构建产物。

像审查智能体的其他改动一样审查结果与源码 diff，尤其是仅凭视觉预览无法确认的行为。

## 结束会话

先 Accept 或放弃当前这组变体，然后用退出控件或让智能体停止 Live Mode。它会停掉辅助进程并清理临时连接。

如果会话被打断，让智能体恢复即可。Live Mode 会保留会话记录，能检查还有什么未完成，而不是把同样的工作重做一遍。

要做新页面或大刀阔斧的重设计，也可以直接向 Impeccable 描述这项工作。
