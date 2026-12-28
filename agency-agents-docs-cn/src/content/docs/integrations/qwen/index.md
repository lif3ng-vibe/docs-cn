---
title: 'Qwen Code 集成'
---

Qwen Code 使用 `.qwen/agents/` 下的项目级 `.md` 子智能体文件。

生成的文件来自 `scripts/convert.sh --tool qwen`，它为每个智能体
向 `integrations/qwen/agents/` 写一个 SubAgent Markdown 文件。

## 版本要求

需要 Qwen Code **0.25.1 或更高版本**。更早的版本会把子智能体提示词里的每个 `${name}` 都当作待填的取值，没有值可填就拒绝启动该智能体（报 "Missing context values for the following keys: …"）。不少智能体的代码示例里会出现 `${name}`，所以在这些旧版本上它们无法启动。从 0.25.1 起，Qwen 会把没有填充的 `${name}` 原样保留（[#1081](https://github.com/msitarzewski/agency-agents/issues/1081)）。

Qwen 确实会填充三个名字：`${task_prompt}`、`${hook_context}` 和 `${external_inputs_override}`。`scripts/lint-agents.sh` 会在智能体正文里拒绝它们，所以启动时不会有任何智能体文本被替换。

## 生成

从仓库根目录：

```bash
./scripts/convert.sh --tool qwen
```

## 安装

从你的目标项目根目录运行安装器：

```bash
cd /your/project && /path/to/agency-agents/scripts/install.sh --tool qwen
```

这会把生成的 SubAgent 文件复制到：

```text
.qwen/agents/
```

## 在 Qwen Code 中刷新

安装后：

- 在 Qwen Code 中运行 `/agents manage` 刷新智能体列表，或
- 重启当前 Qwen Code 会话

## 注意事项

- Qwen Code 是项目级作用域，不是用户主目录级
- 生成的 Qwen 文件使用极简 frontmatter：`name`、`description` 和
  可选的 `tools`
- 如果你在本仓库里更新了智能体，重装前请先重新生成 Qwen 产物