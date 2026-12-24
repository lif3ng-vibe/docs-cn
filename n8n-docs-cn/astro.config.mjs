// @ts-check
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import { rehypeBaseLinks } from './src/plugins/base-links.mjs';
import { sidebar } from './sidebar.generated.mjs';

// hub Pages 部署注入（无 env 时本地开发走根路径）
const DOCS_SITE = process.env.DOCS_SITE || 'http://localhost:4321';
const DOCS_BASE = (process.env.DOCS_BASE || '/').replace(/\/+$/, '') || '/';

let redirects = {};
try {
  const raw = JSON.parse(readFileSync(new URL('./redirects.generated.json', import.meta.url), 'utf8'));
  // Starlight/astro redirects：键为源路径（不带尾斜杠），值为目标 slug
  for (const [from, to] of Object.entries(raw)) {
    redirects[from.replace(/\/+$/, '') || '/'] = to.replace(/^\/|\/+$/g, '');
  }
} catch {}

export default defineConfig({
  site: DOCS_SITE,
  base: DOCS_BASE,
  redirects,
  integrations: [
    starlight({
      title: 'n8n 中文文档',
      description:
        'n8n 官方文档全站中文镜像（非官方翻译）——工作流自动化与智能体平台：快速上手、部署托管、构建工作流、AI 智能体、集成节点与管理运维。',
      defaultLocale: 'root',
      locales: {
        root: { label: '简体中文', lang: 'zh-CN' },
      },
      customCss: ['./src/styles/custom.css'],
      sidebar,
    }),
  ],
  markdown: {
    // Astro 7 走 Sätteri 处理器，显式 unified() 管线挂 rehype 插件
    processor: unified({
      // 正文内链/图片是根绝对路径，构建期统一补 base 前缀（免 CI sed，gstack/worktrunk 同款）
      rehypePlugins: [[rehypeBaseLinks, DOCS_BASE]],
    }),
  },
});
