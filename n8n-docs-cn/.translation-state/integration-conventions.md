# 集成参考页统一译法约定（B12 起生效，子代理提示词同款）

适用范围：`src/content/docs/integrations/**`（967 页）。常规页规范见项目根 `TRANSLATION-SPEC.md`，本文件只记录集成参考页的**追加约定**。

## 不译（UI 取值/标识符）

- `## Operations` / `## Actions` 下的资源/动作列表（Attendance、Create、Get All、Update 等）整段保留英文——它们是节点 UI 下拉的原文取值
- 节点类型名 `n8n-nodes-base.xxx` / `n8n-nodes-langchain.xxx`、参数名、字段名（**API Key**、**Client ID** 等）、操作名、选项取值、表达式、代码块、链接目标
- **frontmatter title 里的节点名保留英文**（如 "Execute Command"、"If"、"RSS Feed"——UI 标识符）；title 里的通用描述词要译（"Common issues"→「常见问题」、"Version history"→「版本历史」；凭据页 title "X credentials"→「X 凭据」）
- change-type 枚举（Added / Removed / Behavior changed / Initial）按取值列保留英文
- 表格的命令列/取值列/默认值列不译；表头与说明列要译

## 标题译法（显式锚点原样保留）

| 英文 | 中文 |
|---|---|
| `## Operations` | `## 操作` |
| `## Actions` | `## 动作` |
| `## Node parameters` / `## Parameters` | `## 节点参数` / `## 参数` |
| `## Node options` / `## Options` | `## 节点选项` / `## 选项` |
| `## Templates and examples` | `## 模板与示例` |
| `## Related resources` | `## 相关资源` |
| `## Supported authentication methods` | `## 支持的身份验证方式` |
| `## Using OAuth2` / `## Using API key` | `## 使用 OAuth2` / `## 使用 API key` |
| `## Prerequisites` | `## 前置条件` |
| `## Version history` | `## 版本历史` |
| `## Common issues` | `## 常见问题` |

标题带 `<a id="…"></a>` 的：只译标题文字，锚点原样保留。

## 样板句统一译法（逐字沿用，仅替换节点/服务名 X）

- "Learn how to use the X node in n8n. Follow technical documentation to integrate X node into your workflows." → 「了解如何在 n8n 中使用 X 节点。参考技术文档，把 X 节点集成到你的工作流中。」
- "Use the X node to automate work in X, and integrate X with other applications." → 「用 X 节点自动化 X 中的工作，并把 X 与其他应用集成。」
- "On this page, you'll find a list of operations the X node supports, and links to more resources." → 「本页列出 X 节点支持的操作，并提供更多资源的链接。」
- Credentials aside：`**Credentials**` → `**凭据**`；"Refer to [X credentials](…) for guidance on setting up authentication." → 「身份验证的设置指引参见 [X 凭据](…)。」
- AI tool aside：`**This node can be used as an AI tool**` → `**此节点可用作 AI 工具**`；正文 → 「此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。」
- "Refer to [X's API documentation](…) for more information about the service." → 「更多关于该服务的信息，参见 [X 的 API 文档](…)。」
- "You can use these credentials to authenticate the following nodes:" → 「这些凭据可用于以下节点的身份验证：」
- "Documentation for X credentials. Use these credentials to authenticate X in n8n, a workflow automation platform." → 「X 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 X 的身份验证。」
- Templates 行 → 「[浏览 X 节点的集成模板](URL)或[搜索全部模板](URL)」

## 锚点与映射

- 页内 `](#anchor)` 链接指向无显式锚点的标题：重算（github-slugger：CJK 保留、空格转连字符、点号剥除）
- 被其它页跨页引用的常用锚点（如 `#node-version-N`）若目标标题无显式锚点：优先给标题**补显式 `<a id="原名"></a>`** 保住英文锚点
- 重算/补过锚点的文件写 `.anchor-maps/<批次>/<文件名>.map.md`（每行 `原英文标题 | 中文标题 | 新锚点`）

## 节奏纪律

- 每回复处理 1-3 个文件，总源码 ≤12KB；单文件 >8KB 时一次一个
- 已译页登记 `.translation-state/translated.txt`（前缀 `integrations/`）
