---
title: RPI 工作流
description: Research → Plan → Implement 三阶段系统化开发工作流，每个阶段都设有验证门禁，避免在不具备可行性的功能上浪费精力。
---

**RPI** = **R**esearch（调研）→ **P**lan（规划）→ **I**mplement（实现）

一套带验证门禁的系统化开发工作流，每个阶段都设有验证关卡。避免在不具备可行性的功能上浪费精力，并确保文档完备齐全。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 概览

![RPI 工作流](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/development-workflows/rpi/rpi-workflow.svg)

---

## 安装

将 `.claude` 文件夹（包含 `agents/` 与 `commands/rpi/`）复制到你的仓库根目录，然后创建 `rpi/plans` 目录。

---

## 示例工作流

### 功能示例：用户认证

**步骤 1：描述**
```
User: "Add OAuth2 authentication with Google and GitHub providers"

1. Claude generates plan
   → Output: rpi/plans/oauth2-authentication.md
2. Create feature folder: rpi/oauth2-authentication/
3. Copy the plan into the feature folder
4. Rename the plan to REQUEST.md
   → Final: rpi/oauth2-authentication/REQUEST.md
```

**步骤 2：调研**
```bash
/rpi:research rpi/oauth2-authentication/REQUEST.md
```
输出：
- `research/RESEARCH.md`——包含分析内容
- 结论：**GO**（可行，且与整体战略一致）

**步骤 3：规划**
```bash
/rpi:plan oauth2-authentication
```
输出：
- `plan/pm.md`——用户故事与验收标准
- `plan/ux.md`——登录 UI 流程
- `plan/eng.md`——技术架构
- `plan/PLAN.md`——3 个阶段，15 项任务

**步骤 4：实现**
```bash
/rpi:implement oauth2-authentication
```
进度：
- 阶段 1：后端基础 → PASS
- 阶段 2：前端集成 → PASS
- 阶段 3：测试与打磨 → PASS

结果：功能开发完成，可以发起 PR。

---

## 功能文件夹结构

所有功能开发工作都存放在 `rpi/{feature-slug}/` 中：

```
rpi/{feature-slug}/
├── REQUEST.md              # Step 1: Initial feature description
├── research/
│   └── RESEARCH.md         # Step 2: GO/NO-GO analysis
├── plan/
│   ├── PLAN.md             # Step 3: Implementation roadmap
│   ├── pm.md               # Product requirements
│   ├── ux.md               # UX design
│   └── eng.md              # Technical specification
└── implement/
    └── IMPLEMENT.md        # Step 4: Implementation record
```

---

## 智能体与命令

| 命令 | 使用的智能体 |
|------|--------------|
| `/rpi:research` | requirement-parser、product-manager、Explore、senior-software-engineer、technical-cto-advisor、documentation-analyst-writer |
| `/rpi:plan` | senior-software-engineer、product-manager、ux-designer、documentation-analyst-writer |
| `/rpi:implement` | Explore、senior-software-engineer、code-reviewer |
