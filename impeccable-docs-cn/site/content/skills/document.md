---
tagline: "记录你的视觉系统，让后续工作有章可循。"
---

<div class="docs-viz-hero">
  <div class="docs-viz-file">
    <div class="docs-viz-file-header">
      <span class="docs-viz-file-name">DESIGN.md</span>
      <span class="docs-viz-file-status">DESIGN.md 格式</span>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">01</span>
        <span class="docs-viz-designmd-title">Overview</span>
      </div>
      <p class="docs-viz-designmd-note">创意北极星：<em>"The Editorial Sanctuary"</em>。安静的字体、慷慨的留白、一个坚决的强调色。</p>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">02</span>
        <span class="docs-viz-designmd-title">Colors</span>
      </div>
      <div class="docs-viz-designmd-swatches" aria-hidden="true">
        <span class="docs-viz-designmd-swatch" style="background:#1a1a1a"></span>
        <span class="docs-viz-designmd-swatch" style="background:#f5f3ef"></span>
        <span class="docs-viz-designmd-swatch" style="background:oklch(60% 0.22 30)"></span>
        <span class="docs-viz-designmd-swatch" style="background:oklch(90% 0.02 30)"></span>
      </div>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">03</span>
        <span class="docs-viz-designmd-title">Typography</span>
      </div>
      <div class="docs-viz-designmd-type">
        <span class="docs-viz-designmd-type-display">Aa</span>
        <span class="docs-viz-designmd-type-body">Cormorant Garamond &middot; Instrument Sans</span>
      </div>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">04</span>
        <span class="docs-viz-designmd-title">Layout</span>
      </div>
      <p class="docs-viz-designmd-note">内容栏上限 72ch；区块间距成比例（4 / 8 / 16 / 32）。</p>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">05</span>
        <span class="docs-viz-designmd-title">Elevation &amp; Depth</span>
      </div>
      <p class="docs-viz-designmd-note">默认扁平。阴影只在对状态作出响应时出现。</p>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">06</span>
        <span class="docs-viz-designmd-title">Shapes</span>
      </div>
      <p class="docs-viz-designmd-note">小圆角（4px）用于控件，大圆角（12px）用于卡片，不混用。</p>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">07</span>
        <span class="docs-viz-designmd-title">Components</span>
      </div>
      <div class="docs-viz-designmd-comps" aria-hidden="true">
        <span class="docs-viz-designmd-btn">订阅</span>
        <span class="docs-viz-designmd-chip">筛选</span>
        <span class="docs-viz-designmd-card">卡片</span>
      </div>
    </div>
    <div class="docs-viz-designmd-section">
      <div class="docs-viz-designmd-head">
        <span class="docs-viz-designmd-num">08</span>
        <span class="docs-viz-designmd-title">Do's and Don'ts</span>
      </div>
      <div class="docs-viz-designmd-rules">
        <span class="docs-viz-designmd-do">中性色向强调色色相偏 tint。</span>
        <span class="docs-viz-designmd-dont">用渐变文字做强调。</span>
      </div>
    </div>
  </div>
  <p class="docs-viz-caption">正文按固定顺序支持八个小节：Overview、Colors、Typography、Layout、Elevation &amp; Depth、Shapes、Components、Do's and Don'ts。YAML frontmatter 存放令牌值，机器可读的附加元数据生成到 <code>.impeccable/design.json</code>。</p>
</div>

> 大多数智能体使用 `/impeccable`。在 Codex 中则使用 `$impeccable`。

当项目有一套想保住的视觉风格时，就用 `document`。Impeccable 会读取现有界面，把它的颜色、字体、布局与组件规则记录到 `DESIGN.md` 中。

在设计成型之后、旧记录已经过时之时，或重设计之前（先留档今天的样子）运行它。

## 试一试

```
/impeccable document
```

如果 `DESIGN.md` 已经存在，Impeccable 会先展示它的内容，并询问你想如何更新，然后才覆盖任何东西。

## 工作原理

- **找到体系**：检视令牌、样式、组件；浏览器可用时也检查渲染后的页面。
- **解释选择**：确认设计的性格，以及颜色、字体与组件各自承担的角色。
- **写下记录**：把可复用的值整理成结构化形式，并用易读的文字说明用法。
- **准备设计面板**：生成 Live Mode 所需的附加元数据与组件预览。

示意摘录：界面里「你的常点订单」区块使用的深绿主按钮，在 `DESIGN.md` 中记为 `colors.action: "#263c32"`——主操作使用深绿色主按钮，次要动作保持低调，键盘操作时按钮的焦点轮廓保持可见。记录把可复用的值与它的用法联系起来。document 捕捉的是既成选择；请审阅一遍，别让一次偶然变成一条规则。

常规扫描会得到两个文件。`DESIGN.md` 承载视觉系统及其设计令牌：颜色、间距等事物的具名取值。`.impeccable/design.json` 补充 Markdown 格式装不下的元数据与组件预览。这个生成文件无需手动编辑。

### DESIGN.md 是什么格式？

该文件遵循 DESIGN.md 格式：YAML frontmatter 存放令牌值，Markdown 正文解释其用法。正文按顺序支持八个小节：Overview、Colors、Typography、Layout、Elevation & Depth、Shapes、Components、Do's and Don'ts（概览、颜色、字体、布局、层级与深度、形状、组件、宜与忌）。无关小节可省略。编辑时保留生成的英文标题，工具才能识别它们。

动效设置、完整组件预览等额外元数据放在 `.impeccable/design.json`；令牌值仍保留在 `DESIGN.md`。

### 还没有视觉体系？先用种子起步。

```
/impeccable document --seed
```

种子（seed）模式帮你在实现之前选定视觉方向。它需要产品上下文和第一个待设计的界面，然后带你走一遍方向工作坊。如果本次会话已经选过方向，它会沿用那个选择。

结果是一份明确标记为起点的记录，未定的实现细节保持开放。它不会凭空造出一套完整的令牌库，也暂时不生成那个附加元数据文件。等有了代码，再运行一次 `document` 来捕捉真实的体系。

已经成型、风格统一的界面应当用常规扫描模式来记录。如果你想换掉它的视觉气质，请明确要求一次重设计。

## 检查结果

把记录与界面对照。颜色和字体对吗？组件规则描述的是有意为之的模式吗？删掉来自一次性页面的规则，修正一切不再反映设计的内容。

如果重复的样式还需要变成共享代码，就用 `extract`。document 负责记录体系；extract 负责整合它的实现。
