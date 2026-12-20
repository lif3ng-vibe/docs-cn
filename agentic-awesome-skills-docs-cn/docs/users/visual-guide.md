# 可视化指南：AAS Core 与技能分发

本指南展示 AAS Core 的主要工作流，以及配套的目录与分发界面。

---

> 请先阅读 [GitHub 安装指南](getting-started.md#install-and-update-without-npm)。要使用下方的安装命令，请先[准备一份源码检出](getting-started.md#use-the-installer-from-a-github-checkout)。

## 整体流程

```
PROJECT
   │ inspected by Codex or Claude, not by AAS
   ▼
AGENT SEARCHES + READS COMPLETE LOCAL CATALOG
   │
   ▼
CODEX OR CLAUDE CHOOSES EXACT SKILL IDS
   │
   ▼
compose_stack ── validates · pins · never recommends
   │
   ▼
AGENT PROPOSES aas-stack.json (no selection policy)
   │
   ├────────► WORKBENCH (optional browser-local review)
   ▼
CLI VALIDATE ──► CLI PLAN ──► HUMAN REVIEW

Supported path: stop after plan review.
Apply and recovery remain experimental.
```

---

## 仓库结构（可视化）

```
agentic-awesome-skills/
│
├── 📄 README.md                         ← Overview and quick start
├── 📄 CONTRIBUTING.md                  ← Contributor workflow
├── 📄 CATALOG.md                       ← Full generated catalog
│
├── 📁 skills/                          ← 3,873+ skills live here
│   │
│   ├── 📁 brainstorming/
│   │   └── 📄 SKILL.md                 ← Skill definition
│   │
│   ├── 📁 stripe-integration/
│   │   ├── 📄 SKILL.md
│   │   └── 📁 examples/                ← Optional extras
│   │
│   ├── 📁 game-development/
│   │   └── 📁 2d-games/
│   │       └── 📄 SKILL.md             ← Nested skills also supported
│   │
│   └── ... (3,873+ total)
│
├── 📁 apps/
│   └── 📁 web-app/                     ← Interactive browser
│
├── 📁 tools/
│   ├── 📁 scripts/                     ← Validators and generators
│   ├── 📁 lib/                         ← Shared helpers
│   └── 📁 bin/                         ← Installer entrypoint
│
└── 📁 docs/
    ├── 📁 users/                       ← Getting started, bundles, workflows
    ├── 📁 contributors/                ← Template, anatomy, quality bar
    ├── 📁 maintainers/                 ← Release and maintenance docs
    └── 📁 sources/                     ← Attribution and licenses
```

---

## 替代方式：直接分发技能

```
┌──────────────┐
│ 1. INSTALL   │  Install skills from GitHub for your tool
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ 2. INVOKE    │  Type: @skill-name in AI chat
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ 3. LOAD      │  AI reads SKILL.md file
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ 4. EXECUTE   │  AI follows skill instructions
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ 5. RESULT    │  The agent follows the selected instructions
└──────────────┘
```

---

## 技能分类（可视化地图）

```
                    ┌─────────────────────────┐
                    │  3,873+ SKILLS          │
                    └────────────┬────────────┘
                                 │
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
   ┌────▼────┐            ┌──────▼──────┐         ┌──────▼──────┐
   │ PRODUCT │            │ DEVELOPMENT │         │  SECURITY   │
   │ & UX    │            │ & TESTING   │         │ & RELIAB.   │
   └────┬────┘            └──────┬──────┘         └──────┬──────┘
        │                        │                        │
   • Brainstorming         • React / Next.js       • AppSec reviews
   • Design systems        • TDD / debugging       • Pentest guides
   • Copywriting           • API / backend         • Cloud hardening
                                                    • Incident response
        │                        │                        │
        └────────────────────────┼────────────────────────┘
                                 │
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
   ┌────▼────┐            ┌──────▼──────┐         ┌──────▼──────┐
   │   AI    │            │ DATA / OPS  │         │ DOCS / OSS  │
   │ AGENTS  │            │ & CLOUD     │         │ MAINTENANCE │
   └────┬────┘            └──────┬──────┘         └──────┬──────┘
        │                        │                        │
   • RAG systems           • SQL / analytics        • Release flow
   • LangGraph             • Docker / K8s           • Changelog
   • Prompt engineering    • Terraform / AWS        • PR / review
   • Tooling / MCP         • Observability          • Skill authoring
```

---

## 技能文件结构（可视化）

```
┌─────────────────────────────────────────────────────────┐
│ SKILL.md                                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌───────────────────────────────────────────────┐     │
│  │ FRONTMATTER (Metadata)                        │     │
│  │ ───────────────────────────────────────────── │     │
│  │ ---                                           │     │
│  │ name: my-skill                                │     │
│  │ description: "What this skill does"           │     │
│  │ ---                                           │     │
│  └───────────────────────────────────────────────┘     │
│                                                         │
│  ┌───────────────────────────────────────────────┐     │
│  │ CONTENT (Instructions)                        │     │
│  │ ───────────────────────────────────────────── │     │
│  │                                               │     │
│  │ # Skill Title                                 │     │
│  │                                               │     │
│  │ ## Overview                                   │     │
│  │ What this skill does...                       │     │
│  │                                               │     │
│  │ ## When to Use                                │     │
│  │ - Use when...                                 │     │
│  │                                               │     │
│  │ ## Instructions                               │     │
│  │ 1. First step...                              │     │
│  │ 2. Second step...                             │     │
│  │                                               │     │
│  │ ## Examples                                   │     │
│  │ ```javascript                                 │     │
│  │ // Example code                               │     │
│  │ ```                                           │     │
│  │                                               │     │
│  └───────────────────────────────────────────────┘     │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 安装（可视化步骤）

### 步骤 1：安装仓库
```
┌─────────────────────────────────────────┐
│ Terminal                                │
├─────────────────────────────────────────┤
│   GitHub install guide               │
│                                         │
│ ✓ Installing to                         │
│   ~/.agents/skills/                     │
└─────────────────────────────────────────┘
```

如果你想改用手动的 workspace 式安装，把仓库克隆到 `.agent/skills/` 对 Antigravity 来说仍是有效的自定义路径。

### 步骤 2：验证安装
```
┌─────────────────────────────────────────┐
│ File Explorer                           │
├─────────────────────────────────────────┤
│ 📁 ~/.agents/skills/                    │
│   ├── 📁 brainstorming/                 │
│   ├── 📁 stripe-integration/            │
│   ├── 📁 react-best-practices/          │
│   └── ... (3,873+ total)                │
└─────────────────────────────────────────┘
```

### 步骤 3：使用技能
```
┌─────────────────────────────────────────┐
│ AI Assistant Chat                       │
├─────────────────────────────────────────┤
│ You: @brainstorming help me design      │
│      a todo app                         │
│                                         │
│ AI:  Great! Let me help you think       │
│      through this. First, let's         │
│      understand your requirements...    │
│                                         │
│      What's the primary use case?       │
│      a) Personal task management        │
│      b) Team collaboration              │
│      c) Project planning                │
└─────────────────────────────────────────┘
```

---

## 示例：使用技能（分步）

### 场景：想给应用接入 Stripe 支付

```
┌─────────────────────────────────────────────────────────────┐
│ STEP 1: Identify the Need                                  │
├─────────────────────────────────────────────────────────────┤
│ "I need to add payment processing to my app"                │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ STEP 2: Find the Right Skill                               │
├─────────────────────────────────────────────────────────────┤
│ Search: "payment" or "stripe"                               │
│ Found: @stripe-integration                                  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ STEP 3: Invoke the Skill                                   │
├─────────────────────────────────────────────────────────────┤
│ You: @stripe-integration help me add subscription billing  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ STEP 4: AI Loads Skill Knowledge                           │
├─────────────────────────────────────────────────────────────┤
│ • Stripe API patterns                                       │
│ • Webhook handling                                          │
│ • Subscription management                                   │
│ • Best practices                                            │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ STEP 5: Get Expert Help                                    │
├─────────────────────────────────────────────────────────────┤
│ AI provides:                                                │
│ • Code examples                                             │
│ • Setup instructions                                        │
│ • Security considerations                                   │
│ • Testing strategies                                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 查找技能（可视化指南）

### 方法 1：按分类浏览
```
README.md → Scroll to "Full Skill Registry" → Find category → Pick skill
```

### 方法 2：按关键词搜索
```
Terminal → ls skills/ | grep "keyword" → See matching skills
```

### 方法 3：使用索引
```
Open skills_index.json → Search for keyword → Find skill path
```

---

## 创建你的第一个技能（可视化工作流）

```
┌──────────────┐
│ 1. IDEA      │  "I want to share my Docker knowledge"
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ 2. CREATE    │  mkdir skills/docker-mastery
└──────┬───────┘  touch skills/docker-mastery/SKILL.md
       │
       ↓
┌──────────────┐
│ 3. WRITE     │  Add frontmatter + content
└──────┬───────┘  (Use docs/contributors/skill-template.md)
       │
       ↓
┌──────────────┐
│ 4. TEST      │  Copy to your tool's installed skills path
└──────┬───────┘  Try: @docker-mastery
       │
       ↓
┌──────────────┐
│ 5. VALIDATE  │  npm run validate
└──────┬───────┘
       │
       ↓
┌──────────────┐
│ 6. SUBMIT    │  git commit + push + Pull Request
└──────────────┘
```

---

## 技能复杂度分级

```
┌─────────────────────────────────────────────────────────────┐
│                    SKILL COMPLEXITY                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  SIMPLE                    STANDARD              COMPLEX    │
│  ──────                    ────────              ───────    │
│                                                             │
│  • 1 file                  • 1 file              • Multiple │
│  • 100-200 words           • 300-800 words       • 800-2000 │
│  • Basic structure         • Full structure      • Scripts  │
│  • No extras               • Examples            • Examples │
│                            • Best practices      • Templates│
│                                                  • Docs     │
│  Example:                  Example:              Example:   │
│  git-pushing               brainstorming         loki-mode  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 贡献的影响（可视化）

```
Your Contribution
       │
       ├─→ Improves Documentation
       │        │
       │        └─→ Helps 1000s of developers understand
       │
       ├─→ Creates New Skill
       │        │
       │        └─→ Enables new capabilities for everyone
       │
       ├─→ Fixes Bug/Typo
       │        │
       │        └─→ Prevents confusion for future users
       │
       └─→ Adds Example
                │
                └─→ Makes learning easier for beginners
```

---

## 学习路径（可视化路线图）

```
START HERE
    │
    ↓
┌─────────────────┐
│ Read            │
│ GETTING_STARTED │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Try 2-3 Skills  │
│ in AI Assistant │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Read            │
│ SKILL_ANATOMY   │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Study Existing  │
│ Skills          │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Create Simple   │
│ Skill           │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Read            │
│ CONTRIBUTING    │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Submit PR       │
└────────┬────────┘
         │
         ↓
    CONTRIBUTOR! 🎉
```

---

## 快速提示（可视化速查表）

```
┌─────────────────────────────────────────────────────────────┐
│                    QUICK REFERENCE                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📥 INSTALL                                                 │
│  [GitHub install guide]                                    │
│                                                             │
│  🎯 USE                                                     │
│  @skill-name [your request]                                 │
│                                                             │
│  🔍 FIND                                                    │
│  ls skills/ | grep "keyword"                                │
│                                                             │
│  ✅ VALIDATE                                                │
│  npm run validate                                          │
│                                                             │
│  📝 CREATE                                                  │
│  1. mkdir skills/my-skill                                   │
│  2. Create SKILL.md with frontmatter                        │
│  3. Add content                                             │
│  4. Test & validate                                         │
│  5. Submit PR                                               │
│                                                             │
│  🆘 HELP                                                    │
│  • docs/users/getting-started.md                            │
│  • docs/users/faq.md                                        │
│  • CONTRIBUTING.md                                          │
│  • docs/contributors/skill-anatomy.md                       │
│  • GitHub Issues - Ask questions                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 成功故事（可视化时间线）

```
Day 1: Install skills
  │
  └─→ "Wow, @brainstorming helped me design my app!"

Day 3: Use 5 different skills
  │
  └─→ "These skills save me so much time!"

Week 1: Create first skill
  │
  └─→ "I shared my expertise as a skill!"

Week 2: Skill gets merged
  │
  └─→ "My skill is helping others! 🎉"

Month 1: Regular contributor
  │
  └─→ "I've contributed 5 skills and improved docs!"
```

---

## 下一步

1. ✅ **理解**可视化结构
2. ✅ **安装**技能到你的 AI 工具
3. ✅ **试用**来自不同分类的 2-3 个技能
4. ✅ **阅读** CONTRIBUTING.md
5. ✅ **创建**你的第一个技能
6. ✅ **分享**给社区

---

**喜欢看图学习**？这份指南应该能帮到你！还有疑问？请看：
- [getting-started.md](getting-started.md) - 纯文字版入门
- [skill-anatomy.md](../contributors/skill-anatomy.md) - 详细拆解
- [CONTRIBUTING.md](../../CONTRIBUTING.md) - 如何参与贡献

**准备好贡献了吗**？你可以的！💪
