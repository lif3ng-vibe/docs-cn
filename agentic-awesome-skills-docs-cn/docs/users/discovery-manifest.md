# 面向自定义集成的稳定技能清单 v1

本页介绍供自定义宿主集成与懒加载器使用的、兼容旧版的 `skills_index.json` 合约。

对于 Codex 与 Claude Code，请使用 [AAS Core](aas-core.md)，而不要把宿主直接接到本仓库的清单上。AAS Core 会把已验证本地目录中的每个技能，通过受限的只读 MCP（Model Context Protocol，MCP）工具暴露出来，用于搜索、检查以及由智能体自主掌控的组合。对于没有 AAS Core 宿主适配器的集成，原始清单仍然有用。

## 清单合约（v1）

- **规范文件：**仓库根目录下的 `skills_index.json`。
- **镜像文件：**`data/skills_index.json` 必须是与 `skills_index.json` 完全一致的兼容镜像。
- **格式：**JSON 数组，每个技能一个对象。
- **Schema：**[`schemas/skills-index.v1.schema.json`](../../schemas/skills-index.v1.schema.json)

## 必填字段

每个清单条目包含：

- `id` – 技能标识符（与 `@skill-id` 相同）。
- `path` – 技能文件夹的相对路径，例如 `skills/brainstorming`。
- `category` – UI/搜索界面使用的分组。
- `name` – 显示名称。
- `description` – 用途/触发条件的简短摘要。
- `risk` – 仓库风险标签之一。
- `source` – 权威性/信任元数据的来源。
- `date_added` – ISO 日期字符串或 `null`。

允许添加额外字段，`plugin` 元数据为可选。

## 推荐的宿主行为

稳定的集成不应在启动时加载每个技能的指令文件。

- 读取清单（`skills_index.json`）。
- 仅解析对话中所请求的 `@skill-id` 值。
- 对每个已解析的技能，按需读取对应的那个 `SKILL.md`。
- 强制每轮上限，确保用户提示保持在上下文限制之内。
- 校验每个已解析的路径都位于所配置的 `SKILLS_ROOT` 之下。

这是防止自定义多技能宿主出现上下文截断与轨迹转换错误的主要手段。它并非 AAS Core 的目录或堆栈生命周期合约。

## 为什么存在 `data/` 镜像

保留 `data/skills_index.json` 是为了向下兼容仍在从 `data/` 子树读取的客户端。稳定合约是两个文件包含相同的数据内容。

## 快速结构示例

```json
{
  "id": "brainstorming",
  "path": "skills/brainstorming",
  "category": "planning",
  "name": "brainstorming",
  "description": "Use before any creative or constructive work.",
  "risk": "safe",
  "source": "official",
  "date_added": "2026-02-27"
}
```

## 相关文档

- [`docs/users/aas-core.md`](aas-core.md)
- [`docs/integrations/jetski-cortex.md`](../integrations/jetski-cortex.md)
- [`docs/integrations/jetski-gemini-loader/README.md`](../integrations/jetski-gemini-loader/README.md)
- [`docs/users/windows-truncation-recovery.md`](windows-truncation-recovery.md)
