// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sidebar from './sidebars.generated.mjs';

// hub Pages 部署注入（无 env 时本地开发走根路径）
const DOCS_SITE = process.env.DOCS_SITE || 'http://localhost:4321';
const DOCS_BASE = (process.env.DOCS_BASE || '/').replace(/\/+$/, '') || '/';

export default defineConfig({
  site: DOCS_SITE,
  base: DOCS_BASE,
  integrations: [
    starlight({
      title: 'Cinetic Studio',
      description:
        'Cinetic Studio 中文文档（非官方翻译）：面向编码智能体的动效设计技能——写脚本、动画面、配乐剪辑、核对导出，成片连同可改的源码一起交付。',
      // 单语言中文：必须 root + lang（写 'zh' 会强制 /zh/ URL 前缀导致 slug 失配）
      defaultLocale: 'root',
      locales: {
        root: { label: '简体中文', lang: 'zh-CN' },
      },
      logo: {
        src: './src/assets/cinetic-mark.svg',
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/Leonxlnx/cinetic' },
      ],
      customCss: ['./src/styles/custom.css'],
      // 侧栏由 scripts/gen-sidebar.mjs 从各页 frontmatter title 机械生成，保证两边一致
      sidebar,
    }),
  ],
});
