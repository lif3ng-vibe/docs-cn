#!/usr/bin/env node
// spec-b2a.mjs — B2 批（一）：changed 页新串 + 词典索引新词条卡片 + 共享促销串（chrome）
import fs from 'node:fs';

const chrome = {
  'Two weeks with Matt Pocock · Live office hours': '两周课程，Matt Pocock 亲授 · 含实时答疑',
};

const spec = {
  _chrome: { strict: chrome },
  'ai-coding-dictionary': {
    strict: {
      'Home Repo': 'Home Repo（主仓库）',
      'One repo that holds your skills, AGENTS.md and shared docs, and points at your other repos. You run your agent from it.':
        '一个存放你的技能、AGENTS.md 与共享文档、并指向你其他仓库的仓库。你从这里启动智能体。',
      'View mattpocock/dictionary-of-ai-coding on GitHub, 5,788 stars': '在 GitHub 上查看 mattpocock/dictionary-of-ai-coding，5,788 颗星',
    },
  },
  'my-grill-me-skill-has-gone-viral': {
    strict: {},
  },
  'streaming-in-next-question-suggestions-with-the-ai-sdk': {
    strict: {
      'Go deeper:': '深入阅读：',
      'join the waitlist for Software Factories for Real Engineers': '加入"面向真正工程师的软件工厂"候补名单',
    },
  },
  skills: {
    strict: {
      'View mattpocock/skills on GitHub, 338,588 stars': '在 GitHub 上查看 mattpocock/skills，338,588 颗星',
    },
  },
  'skills-code-review': {
    strict: {
      'Read full SKILL.md': '阅读完整 SKILL.md',
      'reviews the diff between your working tree and a fixed point you name (a commit, a branch, a tag,':
        '会评审你的工作树与你指定的基准点（某个 commit、分支、标签，',
      "Yes. It reviews everything since the merge-base with your fixed point: commits, staged and unstaged changes, and new files that git doesn't ignore. Unrelated edits in your working tree get reviewed too, so stash those first.":
        '会。它评审你的基准点与合并基（merge-base）之间的全部内容：提交、已暂存与未暂存的改动，以及 git 未忽略的新文件。你工作树里不相关的改动也会被评审，所以先把它们 stash 起来。',
      'View /code-review SKILL.md on mattpocock/skills': '在 mattpocock/skills 上查看 /code-review 的 SKILL.md',
    },
  },
  'skills-implement': {
    strict: {
      'Also installs': '同时安装',
      ', which /': '（这些是 /',
      'calls.': ' 会调用的技能）。',
      'Read full SKILL.md': '阅读完整 SKILL.md',
      'Can I keep the review out of the run?': '能不能把评审从运行流程里拿掉？',
      'Yes. Some people do not want it there, because an agent reviewing the code it just wrote is biased toward its own solution. Running':
        '可以。有人不想把它放进流程：智能体评审自己刚写的代码，会偏袒自己的方案。运行',
      'View /implement SKILL.md on mattpocock/skills': '在 mattpocock/skills 上查看 /implement 的 SKILL.md',
    },
  },
  'skills-implement-spec': {
    strict: {
      'AI Skills for Real Engineers · 8 min read · Updated Oct 5, 2026': '面向真正工程师的 AI 技能 · 8 分钟阅读 · 更新于 2026-10-05',
      'Also installs': '同时安装',
      ', which /': '（这些是 /',
      'calls.': ' 会调用的技能）。',
      'Read full SKILL.md': '阅读完整 SKILL.md',
      'The tracker decides whether a pull request exists at all. If your tracker closes work through PRs, or you ask for one, t':
        '工单追踪器决定到底有没有 pull request 这回事。如果你的追踪器通过 PR 收尾工作，或者你要求开 PR，技能会在首次合并后开一个 draft PR，结束时把代码评审报告评论到 PR 上并标记为 ready。否则运行停在集成分支上，所有工单都按你的追踪器收尾工作的方式解决——对本地 markdown 追踪器可完全离线工作。',
      'View /implement-spec SKILL.md on mattpocock/skills': '在 mattpocock/skills 上查看 /implement-spec 的 SKILL.md',
    },
  },
  'skills-wayfinder': {
    strict: {
      'Also installs': '同时安装',
      ', which /': '（这些是 /',
      'calls.': ' 会调用的技能）。',
      'Read full SKILL.md': '阅读完整 SKILL.md',
      'View /wayfinder SKILL.md on mattpocock/skills': '在 mattpocock/skills 上查看 /wayfinder 的 SKILL.md',
    },
  },
  'skills-writing-for-agents': {
    strict: {
      'Read full SKILL.md': '阅读完整 SKILL.md',
      'View /writing-for-agents SKILL.md on mattpocock/skills': '在 mattpocock/skills 上查看 /writing-for-agents 的 SKILL.md',
    },
  },
};

// my-grill-me 页剩余串已在 chrome，页面级无需新增

fs.writeFileSync('/tmp/spec-b2a.json', JSON.stringify(spec, null, 1));
console.log('spec-b2a written');
