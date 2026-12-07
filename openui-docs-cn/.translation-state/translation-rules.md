# openui 翻译规则（子代理必读）

把指定文件从英文翻译为简体中文。产物直接写回原文件（就地覆盖）。逐文件翻译：**一次回复只处理一个文件**（输出上限 32k）。术语以项目根 `GLOSSARY.md` 为准；本规则与 GLOSSARY 冲突时以 GLOSSARY 为准。

## 不译（保持原样）

- 围栏代码块（```…```）内的全部内容、行内代码 `` `…` ``
- MDX 的 `import`/`export` 语句、JSX 组件名与属性名（`<Tabs items={...}>` 的 items 不动）
- URL、文件路径、CLI 命令、包名（`@openuidev/*`）、环境变量（`XXX_*`）、配置键、API 方法名
- 报错原文、日志原文（工具输出本身保留英文原样）
- 产品/工具名：OpenUI、OpenUI Lang、React、Vue、Svelte、Angular、Next.js、Fumadocs、CopilotKit、
  assistant-ui、LangChain、LangGraph、MCP、shadcn/ui、Vercel、GitHub 等（见 GLOSSARY 不译名单）

## 要译

- 正文段落、标题（h1-h4，除非标题本身是代码/产品名）
- frontmatter 的 `title` / `description` / `seoTitle` **值**（键名不动；description 保持一句话）
- 表格表头与说明列（Method/命令/取值列保留原样）
- `:::tip`/`:::note`/`:::caution` 等提示块文字
- JSX 内的可见文案：组件 children 文本、`title="…"`/`alt="…"`/`aria-label="…"`/placeholder 等**值**里的英文
- 图片 alt 文本；链接的**链接文字**（href 路径一律不动）
- 代码块的 `#` 注释（shell/yaml 清单里的注释要译）；代码注释里 `//`/`/* */` 不译

## 排版（硬规则）

1. 中文全角标点：，。：；？！、（）“”——；中英文/数字之间一个半角空格（如「使用 OpenUI CLI」、「3 个文件」）；代码内保持半角
2. 引号统一 “”（不用「」）；破折号 —— 不带空格
3. **粗体 CJK 闭合**：句读/括注移出粗体——`**……。**后文` ✗ → `**……**。后文` ✓；`**词（gloss）**后文` ✗ → `**词**（gloss）后文` ✓；粗体结尾是文字或行尾则无问题
4. 意译，不逐词直译；术语首次出现附英文原词「生成式 UI（generative UI）」；句式避免翻译腔
5. 标题译文简洁（侧栏宽度有限），与术语表一致

## 锚点映射（每个文件都要做）

译完一个文件后，在同目录 `.anchor-maps/<批次名>/<相对路径>.map.md` 追加标题映射行（无该目录则创建）：

```
原英文标题 | 中文标题 | 新锚点
```

新锚点用 github-slugger 规则计算：小写拉丁、保留 CJK、空格转 `-`、去除 `:/` 等符号。
例：`Quickstart ## 快速开始 quickstart`、`Reactive State ## 响应式状态 reactive-state`、
`Why OpenUI Lang? ## 为什么是 OpenUI Lang？ why-openui-lang`（全角？会被 slugger 去除，尾缀不留符号）。
拿不准时写你计算的结果，终检以构建产物实际 id 为准回修。

## MDX 特殊注意

- 文件内如有 `import … from "./components/…"`，import 行原样保留
- JSX 块（`<Card …>` 多行结构）里只译可见文本节点与字符串属性值，标签结构、缩进不动
- frontmatter 只改值；`title:` 后的内容译成中文但保持单行
- 页内 `#锚点` 链接（`](#some-anchor)`）暂不改路径，只译链接文字；锚点统一在终检批按映射回修

## 汇报格式

每完成一个文件，汇报一行：`<相对路径> done（N 处标题映射）`。全部完成后汇报总结行。不要粘贴译文全文。
