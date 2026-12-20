# 使用指南：编排并使用 AAS 技能栈

> **推荐路径**：让 Codex 或 Claude 检视项目，检索并阅读完整的 AAS 目录，自行选定确切的技能。AAS Core 会记录并校验这一由智能体做出的选择。

> 请先阅读 [GitHub 安装指南](getting-started.md#install-and-update-without-npm)。对于下文的安装命令，请先[准备源码检出](getting-started.md#use-the-installer-from-a-github-checkout)。

## 主工作流：智能体优先的编排

配置好本地 AAS 的 MCP（Model Context Protocol，MCP）后，让你的智能体检视仓库，并为你想要的结果选择一套技术栈：

```text
Inspect this repository and enumerate its primary capability areas. For each
capability, search the complete AAS catalog, paginate or refine the query, and
compare multiple plausible candidates with get_skill when available. Select at
least one non-redundant valid skill per capability, explicitly report catalog
gaps, and evaluate architecture/runtime, languages/frameworks, domain behavior,
data/storage, integrations, testing/quality, security/privacy, UX/accessibility,
deployment/operations, and maintenance workflow. Mark dimensions not applicable
instead of silently omitting them. Do not stop at the first few matches or
optimize for the smallest stack. Core has no semantic policy favoring a small
stack; each manifest has a technical maximum of 128 selected skills. Only then
use compose_stack with a project profile, inspect the schema 2 manifest returned
in memory, and do not apply it.
```

智能体必须在完整目录中使用 `search_skills` 和 `get_skill`，建立能力到技能的覆盖映射，只要主要能力尚未覆盖就继续检索，自行选定确切的 ID，调用 `compose_stack`，然后在呈现之前用 `inspect_stack` 检查内存中的提案。当前目录中的每个技能仍可单独检索、阅读和选择。客户端或 CLI 可以持久化保存评审过的 `aas-stack.json`；启用审计的流程随后可调用 `export_selection_evidence`，用 `inspect_selection_evidence` 校验证据，并在 `artifact-dir` 中原子性地发布清单和独立的 `aas-selection-evidence.json` 伴随文件。使用 `aas stack plan` 预览确切的操作，而不会在目标位置落地技能或托管状态。

选择证据包含 MCP 会话期间观测到的原始 `search_skills` 查询。不要在目录查询中放置机密、凭据、私有源码文本或个人数据。

选择属于编码智能体。AAS MCP 不会自行检视仓库，不会对技能排序或排除，不会安装技能，不会更新目录，也不会更改配置。安装配置、确切的工具边界、CLI 命令和预览限制请见 [AAS Core](aas-core.md)。

`stack apply` 和 `stack recover` 为实验性功能，默认禁用，不属于受支持或经认证的预览安全声明。

---

## 备选工作流：直接安装技能

如果你是通过 **Claude Code** 或 **Codex** 插件进入，而不是使用 AAS Core 或完整库安装，请在提示词中直接调用单个技能。插件附带的是固定的插件安全子集；AAS Core 则会对智能体从已验证目录中选出的确切技术栈进行校验并记录到 `aas-stack.json`。分发模型详见 [plugins.md](plugins.md)。

### 直接分发提供了什么

当你从 GitHub 安装技能或克隆仓库后，你：

✅ **已下载 3,873+ 个技能文件**到你的电脑（默认：`~/.agents/skills/`；如果你用了 `--path`，则是 `~/.agent/skills/` 这样的自定义路径）
✅ **已让这些文件对你的 AI 助手可用**
❌ **并未自动全部启用它们**（它们只是静静地躺在那里等待）

直接分发只是让技能文件对宿主可用。它不会选择项目特定的技术栈，不会记录期望状态，也不会生成预览计划；这些是 AAS Core 的职责。

---

## 直接安装第 1 步：认识技能包

**常见困惑**："我需要逐个单独下载每个技能吗？"

**答案**：不需要！你不需要逐个单独下载每个技能。下面说明技能包究竟是什么：

### 技能包是什么

技能包是按角色组织的**精选技能分组**。它们帮助你决定从哪些技能开始使用，也能以聚焦的插件市场插件形式提供给 Claude Code 和 Codex。

技能包提供人工精选的入围清单。你可以从技能包中单独选择技能，也可以在支持的地方安装其对应的聚焦插件市场插件。

### 技能包不是什么

❌ 单独的技能下载包
❌ 像 `@essentials` 或 `/web-wizard` 那样可调用的超级技能
❌ 大多数用户在常规安装时需要激活的东西
❌ 对技能包内各个技能调用的替代品

### 示例："AAS Web App Builder" 插件

当你看到 [AAS Web App Builder 插件包](bundles.md#-the-aas-web-app-builder-plugin)时，它列出了：

- `frontend-design`
- `react-best-practices`
- `tailwind-patterns`
- 等等

这些是对 Web 开发者应该先试用哪些技能的**建议**。如果你已安装完整库，只需要**在提示词中使用它们**。如果你想要更窄的安装面，可以在提供插件市场的环境中为 Claude Code 或 Codex 安装对应的技能包插件。

关键区别是：

- **完整库安装** = 覆盖最广的目录
- **根插件** = 广泛的插件安全分发
- **技能包插件** = 精选的插件安全子集

权威解释见 [plugins.md](plugins.md)。

如果你在 Antigravity 中希望同一时间只激活一个技能包，请使用激活脚本，而不是尝试直接调用技能包名称：

```bash
./scripts/activate-skills.sh --clear Essentials
./scripts/activate-skills.sh --clear "Web Wizard"
```

---

## 直接安装第 2 步：调用技能

### 简单答案

**只需在与 AI 助手的对话中提到技能名称**。

### 不同工具，不同语法

确切语法因工具而异，但都很简单：

#### Claude Code（CLI）

```bash
# In your terminal/chat with Claude Code:
>> Use @brainstorming to help me design a todo app
```

#### Cursor（IDE）

```bash
# In the Cursor chat panel:
@brainstorming help me design a todo app
```

#### Gemini CLI

```bash
# In your conversation with Gemini:
Use the brainstorming skill to help me plan my app
```

如果 Gemini CLI 在几轮对话后开始卡住，尝试开一个新会话，并将激活的技能临时减少到 2-5 个，以排除上下文增长的影响。

#### Codex CLI

```bash
# In your conversation with Codex:
Apply @brainstorming to design a new feature
```

#### Antigravity IDE

```bash
# In agent mode:
Use @brainstorming to plan this feature
```

> **小贴士**：大多数现代工具都使用 `@skill-name` 语法。拿不准时先试试它！

---

## 直接安装第 3 步：写一条聚焦的提示词

下面是**来自实战的优秀提示词示例**：

### 示例 1：开始一个新项目

**差的提示词**：

> "帮我做一个待办事项应用"

**好的提示词**：

> "用 @brainstorming 帮我设计一个带用户认证和云同步的待办事项应用"

**为什么更好**：你显式调用了技能，并提供了上下文。

---

### 示例 2：审查代码

**差的提示词**：

> "检查我的代码"

**好的提示词**：

> "用 @lint-and-validate 检查 `src/components/Button.tsx` 是否有问题"

**为什么更好**：具体技能 + 具体文件 = 精确结果。

---

### 示例 3：安全审计

**差的提示词**：

> "让我的 API 更安全"

**好的提示词**：

> "用 @api-security-best-practices 审查我在 `routes/api/users.js` 中的 REST 端点"

**为什么更好**：AI 清楚该应用哪个技能的标准。

---

### 示例 4：组合多个技能

**好的提示词**：

> "用 @brainstorming 设计支付流程，然后用 @stripe-integration 实现"

**为什么好用**：你可以在一条提示词中串联多个技能！

---

## 直接安装第 4 步：你的第一个技能

现在就实际用一次技能。按以下步骤操作：

### 场景：你想规划一个新功能

1. **选一个技能**：我们用 `brainstorming`（来自 "Essentials" 技能包）

2. **打开你的 AI 助手**（Claude Code、Cursor 等）

3. **输入这条提示词**：

   ```
   Use @brainstorming to help me design a user profile page for my app
   ```

4. **按回车**

5. **接下来会发生**：
   - AI 加载 brainstorming 技能
   - 它会开始问你结构化的问题（一次一个）
   - 它会引导你完成理解、需求和设计
   - 你逐一回答，它就构建出完整的规格说明

6. **结果**：你会得到一份详细的设计文档——还没写一行代码！

---

## 直接安装第 5 步：手动挑选技能

不要试图一次用上全部 3,873+ 个技能。这里有一个合理的做法：

如果你想在挑选技能前获得特定工具的起点，请看：

- [Claude Code 技能](claude-code-skills.md)
- [Cursor 技能](cursor-skills.md)
- [Codex CLI 技能](codex-cli-skills.md)
- [Gemini CLI 技能](gemini-cli-skills.md)

### 从 "Essentials" 开始（5 个技能，人人都需要）

1. **`@brainstorming`** - 先规划再动手
2. **`@lint-and-validate`** - 保持代码整洁
3. **`@git-pushing`** - 安全保存工作
4. **`@systematic-debugging`** - 更快修复 bug
5. **`@concise-planning`** - 组织任务

**如何使用**：

- 写新代码之前 → `@brainstorming`
- 写完代码之后 → `@lint-and-validate`
- 提交之前 → `@git-pushing`
- 卡住时 → `@systematic-debugging`

### 然后添加特定角色的技能（再加 5-10 个）

在 [bundles.md](bundles.md) 中找到你的角色，并从对应技能包中挑 5-10 个技能。

**Web 开发者示例**：

- `@frontend-design`
- `@react-best-practices`
- `@tailwind-patterns`
- `@seo-audit`

**安全工程师示例**：

- `@api-security-best-practices`
- `@vulnerability-scanner`
- `@ethical-hacking-methodology`

### 最后，按需添加技能

把 [CATALOG.md](../../CATALOG.md) 打开作为参考。当你需要某个具体能力时：

> "我需要集成 Stripe 支付"
> → 检索目录 → 找到 `@stripe-integration` → 用它！

---

## 完整示例：端到端构建一个功能

我们来走一遍一个真实的场景：

### 任务："给我的 Next.js 网站添加博客"

#### 第 1 步：规划（用 @brainstorming）

```
You: Use @brainstorming to design a blog system for my Next.js site

AI: [Asks structured questions about requirements]
You: [Answer questions]
AI: [Produces detailed design spec]
```

#### 第 2 步：实现（用 @nextjs-best-practices）

```
You: Use @nextjs-best-practices to scaffold the blog with App Router

AI: [Creates file structure, sets up routes, adds components]
```

#### 第 3 步：样式（用 @tailwind-patterns）

```
You: Use @tailwind-patterns to make the blog posts look modern

AI: [Applies Tailwind styling with responsive design]
```

#### 第 4 步：SEO（用 @seo-audit）

```
You: Use @seo-audit to optimize the blog for search engines

AI: [Adds meta tags, sitemaps, structured data]
```

#### 第 5 步：测试与部署

```
You: Use @test-driven-development to add tests, then @vercel-deployment to deploy

AI: [Creates tests, sets up CI/CD, deploys to Vercel]
```

**结果**：用最佳实践构建的专业博客，无需手动研究每一步！

---

## 常见问题

### "该用哪个工具？Claude Code、Cursor 还是 Gemini？"

**哪个都行！** 技能是通用的。选你已经在用或更喜欢的工具：

- **Claude Code** - 最适合终端/CLI 工作流
- **Cursor** - 最适合 IDE 集成
- **Gemini CLI** - 最适合 Google 生态
- **Codex CLI** - 最适合 OpenAI 生态

### "能看到所有可用技能吗？"

可以。使用 AAS Core 时，让智能体调用 `search_skills`，并用 `get_skill` 检视候选。直接安装时，你还可以：

1. 浏览 [CATALOG.md](../../CATALOG.md)（可搜索的列表）
2. 运行 `ls ~/.agents/skills/`（或你实际的安装路径）
3. 问你的 AI："你有哪些关于 [主题] 的技能？"

### "安装后需要重启 IDE 吗？"

通常不需要，但如果你的 AI 识别不到某个技能：

1. 尝试重启你的 IDE/CLI
2. 检查安装路径是否与你的工具匹配
3. 试试显式路径：`node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --claude`（或 `--cursor`、`--gemini` 等）

### "能把所有技能一次性加载进模型吗？"

不能。即使你本地安装了 3,873+ 个技能，也不应该把每个 `SKILL.md` 都拼接进单一系统提示词或上下文块。

预期用法是：

- 使用 `skills_index.json`（权威发现清单）来发现存在哪些技能；并且
- 仅当你的宿主为了兼容性从 `data/` 读取时，才使用 `data/skills_index.json`；
- 只加载你在对话中实际使用的那些 `@skill-id` 对应的 `SKILL.md` 文件。

如果你在构建自己的宿主/智能体（例如 Jetski/Cortex + Gemini），请看：

- [`docs/integrations/jetski-cortex.md`](../integrations/jetski-cortex.md)

v1 清单结构定义在：

- [`schemas/skills-index.v1.schema.json`](../../schemas/skills-index.v1.schema.json)
- [`discovery-manifest.md`](discovery-manifest.md)

### "能创建自己的技能吗？"

可以！使用 `@skill-creator` 技能：

```
Use @skill-creator to help me build a custom skill for [your task]
```

### "技能没按预期工作怎么办？"

1. 直接在安装路径下查看该技能的 `SKILL.md` 文件，例如：`~/.agents/skills/[skill-name]/SKILL.md`
2. 阅读描述，确认你的用法正确
3. [提交 issue](https://github.com/sickn33/agentic-awesome-skills/issues) 并附上细节

---

## 速查表

**收藏这段以便快速查阅**：

| 任务             | 要用的技能                      | 提示词示例                                          |
| ---------------- | ------------------------------ | --------------------------------------------------- |
| 规划新功能       | `@brainstorming`               | `Use @brainstorming to design a login system`       |
| 审查代码         | `@lint-and-validate`           | `Use @lint-and-validate on src/app.js`              |
| 排查问题         | `@systematic-debugging`        | `Use @systematic-debugging to fix login error`      |
| 安全审计         | `@api-security-best-practices` | `Use @api-security-best-practices on my API routes` |
| SEO 检查         | `@seo-audit`                   | `Use @seo-audit on my landing page`                 |
| React 组件       | `@react-patterns`              | `Use @react-patterns to build a form component`     |
| 部署应用         | `@vercel-deployment`           | `Use @vercel-deployment to ship this to production` |

---

## 下一步

完整目录工作流：

1. 从 [GitHub 发布版本检出](getting-started.md#prepare-the-github-release-checkout) 安装配置本地 MCP，然后在 [Codex](codex-cli-skills.md) 或 [Claude Code](claude-code-skills.md) 中验证连接。
2. 让智能体检索完整目录，选定确切的 ID，并解释其选择。
3. 评审 `aas-stack.json`，校验它，并预览计划。

直接/手动使用：

1. ✅ **现在就试一个技能** - 从 `@brainstorming` 开始，用在你的任意想法上
2. 📚 **挑 3-5 个技能**，从 [bundles.md](bundles.md) 中你角色对应的技能包里选
3. 🔖 **收藏** [CATALOG.md](../../CATALOG.md)，需要具体能力时查阅
4. 🎯 **试试工作流**，来自 [workflows.md](workflows.md)，获得完整的端到端流程

---

## 效果最大化的进阶技巧

### 技巧 1：每个功能都从 @brainstorming 开始

> 写代码之前，先用 `@brainstorming` 规划。你会省下数小时的重构时间。

### 技巧 2：按顺序串联技能

> 不要试图一次做完所有事。按顺序使用技能：规划 → 构建 → 测试 → 部署

### 技巧 3：提示词要具体

> 差："用 @react-patterns"
> 好："用 @react-patterns 构建一个带动画的模态组件"

### 技巧 4：给出文件路径

> 帮 AI 聚焦："用 @security-auditor 处理 routes/api/auth.js"

### 技巧 5：复杂任务组合多个技能

> "用 @brainstorming 设计，再用 @test-driven-development 带着测试实现"

---

## 还有疑问？

如果还有不明白的地方：

1. 查看 [FAQ](faq.md)
2. 看[实战示例](../contributors/examples.md)
3. [发起讨论](https://github.com/sickn33/agentic-awesome-skills/discussions)
4. [提交 issue](https://github.com/sickn33/agentic-awesome-skills/issues)，帮我们改进这篇指南！

记住：你并不孤单！这个项目的初衷就是让 AI 助手更好用。如果这篇指南没帮到你，请告诉我们，以便我们改进。🙌
