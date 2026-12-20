import { skillCatalogId } from '../src/utils/releaseLinks.js';
import { buildSkillDescription } from '../src/utils/skillDescription.js';
import { buildFaqItems } from '../src/utils/catalogFaq.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectTopSkillEntries, skillIdCollator } from './generate-sitemap.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import { getDocsMetadata } from './docs-metadata.js';
import { remarkHeadings } from '../src/utils/markdownHeadings.js';
import remarkGfm from 'remark-gfm';
import { renderSkillRoutes } from './skill-body-pool.js';
import { setRootFallback } from './render-skill-body.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GITHUB_RELEASES_URL = 'https://github.com/sickn33/agentic-awesome-skills/releases';
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');
const SKILLS_PATH = path.join(PUBLIC_DIR, 'skills.json');
const SEO_LANDING_PAGES_PATH = path.join(ROOT_DIR, 'src', 'data', 'seoLandingPages.json');
const projectIdentity = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src/data/projectIdentity.json'), 'utf8'));

const HOME_CATALOG_COUNT_FALLBACK = 1969;
const PRERENDER_SOCIAL_IMAGE = 'social-card.png';
const SITE_NAME = 'Agentic Awesome Skills';
const REPOSITORY_URL = 'https://github.com/sickn33/agentic-awesome-skills';
const HOSTED_CATALOG_URL = 'https://aaskills.tech/';
function parseCount(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : fallback;
}

function getSiteBaseUrl() {
  const seoSiteUrl = (process.env.SEO_SITE_URL || '').trim().replace(/\/+$/, '');
  if (seoSiteUrl) {
    return seoSiteUrl;
  }

  return HOSTED_CATALOG_URL.replace(/\/+$/, '');
}

function normalizeRoute(routePath) {
  const withLeadingSlash = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return withLeadingSlash === '//' ? '/' : withLeadingSlash;
}

function routeToUrl(routePath, siteBaseUrl) {
  const normalizedRoute = normalizeRoute(routePath);
  const normalizedBase = siteBaseUrl.replace(/\/+$/, '');
  const indexableRoute = normalizedRoute === '/' || normalizedRoute.endsWith('/')
    ? normalizedRoute
    : `${normalizedRoute}/`;
  return `${normalizedBase}${indexableRoute}`;
}

function routeToFilePath(routePath) {
  if (routePath === '/') {
    return path.join(DIST_DIR, 'index.html');
  }

  const normalized = normalizeRoute(routePath).replace(/^\//, '');
  const segments = normalized.split('/').filter(Boolean);

  return path.join(DIST_DIR, ...segments, 'index.html');
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeScriptJson(value) {
  return String(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function removeExistingJsonLdScripts(html) {
  const marker = 'data-seo-jsonld="true"';
  let remaining = html;
  let lowered = html.toLowerCase();

  while (true) {
    const markerIndex = lowered.indexOf(marker);
    if (markerIndex === -1) {
      return remaining;
    }

    const openTagStart = lowered.lastIndexOf('<script', markerIndex);
    if (openTagStart === -1) {
      return remaining;
    }

    const openTagEnd = lowered.indexOf('>', markerIndex);
    if (openTagEnd === -1) {
      return remaining;
    }

    const closeTagStart = lowered.indexOf('</script', openTagEnd + 1);
    if (closeTagStart === -1) {
      return remaining;
    }

    const closeTagEnd = lowered.indexOf('>', closeTagStart + 8);
    if (closeTagEnd === -1) {
      return remaining;
    }

    remaining = `${remaining.slice(0, openTagStart)}${remaining.slice(closeTagEnd + 1)}`;
    lowered = remaining.toLowerCase();
  }
}

function replaceHtmlTag(html, pattern, replacement, insertionPoint) {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }

  return html.replace(insertionPoint, `${replacement}\n${insertionPoint}`);
}

function setMetaTag(html, attributeName, attributeValue, content) {
  const attributeEscaped = escapeRegExp(attributeValue);
  const pattern = new RegExp(`<meta\\s+[^>]*${attributeName}=["']${attributeEscaped}["'][^>]*>`, 'i');
  const replacement = `<meta ${attributeName}="${attributeValue}" content="${escapeHtml(content)}" />`;
  return replaceHtmlTag(html, pattern, replacement, '</head>');
}

function setLinkTag(html, relation, href) {
  const pattern = new RegExp(`<link\\s+[^>]*rel=["']${escapeRegExp(relation)}["'][^>]*>`, 'i');
  const replacement = `<link rel="${relation}" href="${escapeHtml(href)}" />`;
  return replaceHtmlTag(html, pattern, replacement, '</head>');
}

function setTitleTag(html, title) {
  const pattern = /<title[^>]*>[\s\S]*?<\/title>/i;
  const replacement = `<title>${escapeHtml(title)}</title>`;
  return replaceHtmlTag(html, pattern, replacement, '</head>');
}

function setJsonLdTag(html, payload) {
  const cleaned = removeExistingJsonLdScripts(html);
  const tag = `<script type="application/ld+json" data-seo-jsonld="true">${escapeScriptJson(JSON.stringify(payload))}</script>`;
  return cleaned.replace('</head>', `\n${tag}\n</head>`);
}

function safeText(value) {
  return String(value || '').trim();
}

function normalizeMatchText(value) {
  return safeText(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getLandingPageMatchTerms(page) {
  return [
    page.slug,
    page.eyebrow,
    page.h1,
    page.summary,
    page.primaryIntent,
    ...(Array.isArray(page.keywords) ? page.keywords : []),
    ...(Array.isArray(page.relatedTerms) ? page.relatedTerms : []),
  ];
}

// The same immutable pairs are ranked in both directions during one build.
const topicScores = new WeakMap();
function scoreLandingPageForSkill(page, skill) {
  if (!topicScores.has(page)) topicScores.set(page, new WeakMap());
  const scores = topicScores.get(page);
  if (scores.has(skill)) return scores.get(skill);

  const haystack = normalizeMatchText([
    skill.id,
    skill.name,
    skill.description,
    skill.category,
    skill.source,
    skill.path,
  ].filter(Boolean).join(' '));
  const category = normalizeMatchText(skill.category);
  const relatedCategories = Array.isArray(page.relatedCategories)
    ? page.relatedCategories.map(normalizeMatchText)
    : [];
  let score = relatedCategories.includes(category) ? 12 : 0;

  for (const term of getLandingPageMatchTerms(page)) {
    const normalizedTerm = normalizeMatchText(term);

    if (!normalizedTerm || normalizedTerm.length < 3) {
      continue;
    }

    if (haystack.includes(normalizedTerm)) {
      score += Math.min(12, 3 + normalizedTerm.split(' ').length * 2);
      continue;
    }

    const matchedTokens = normalizedTerm
      .split(' ')
      .filter((token) => token.length >= 4 && haystack.includes(token));

    score += Math.min(6, matchedTokens.length);
  }

  scores.set(skill, score);
  return score;
}

function getRelatedLandingPagesForSkill(landingPages, skill, limit = 3) {
  const maxItems = Math.max(0, limit);

  if (maxItems === 0) {
    return [];
  }

  const scoredPages = landingPages
    .map((page, index) => ({
      page,
      index,
      score: scoreLandingPageForSkill(page, skill),
    }))
    .sort((a, b) => {
      if (a.score !== b.score) {
        return b.score - a.score;
      }

      return a.index - b.index;
    });
  const selected = scoredPages.filter(({ score }) => score > 0).map(({ page }) => page);

  for (const { page } of scoredPages) {
    if (selected.length >= maxItems) {
      break;
    }

    if (!selected.includes(page)) {
      selected.push(page);
    }
  }

  return selected.slice(0, maxItems);
}

function getCuratedSkillsForLandingPage(page, skills, byId, limit = 12) {
  const maxItems = Math.max(0, limit);
  if (maxItems === 0 || !Array.isArray(skills)) return [];

  const editorial = (Array.isArray(page.featuredSkillIds) ? page.featuredSkillIds : [])
    .map((id) => byId.get(id))
    .filter(Boolean);
  const selectedIds = new Set(editorial.map((skill) => skill.id));
  const scored = skills
    .map((skill, index) => ({ skill, index, score: scoreLandingPageForSkill(page, skill) }))
    .filter(({ skill, score }) => score > 0 && !selectedIds.has(skill.id))
    .sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      const idCompare = skillIdCollator.compare(safeText(a.skill.id), safeText(b.skill.id));
      return idCompare || a.index - b.index;
    })
    .map(({ skill }) => skill);

  return [...editorial, ...scored].slice(0, maxItems);
}

function buildStaticLinkList(links) {
  return links
    .map((link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`)
    .join('');
}

function buildPrerenderFallback({ heading, description, links }) {
  const items = buildStaticLinkList(links);

  return [
    '<main data-prerender-fallback="true">',
    `<h1>${escapeHtml(heading)}</h1>`,
    `<p>${escapeHtml(description)}</p>`,
    items ? `<nav aria-label="相关专题指南"><ul>${items}</ul></nav>` : '',
    '</main>',
  ].join('');
}

export function buildLandingFallback({ siteBaseUrl, catalogCount }) {
  const links = [
    { href: routeToUrl('/docs/codex-cli-skills', siteBaseUrl), label: 'Codex skills' },
    { href: routeToUrl('/docs/plugins', siteBaseUrl), label: 'Codex plugins' },
    { href: routeToUrl('/plugins/aas-core', siteBaseUrl), label: '面向 Codex 与 ChatGPT 的 AAS Core 插件' },
    { href: routeToUrl('/docs/claude-code-skills', siteBaseUrl), label: 'Claude Code setup' },
    { href: routeToUrl('/core', siteBaseUrl), label: 'Explore the skill catalog' },
    { href: routeToUrl('/docs/aas-core', siteBaseUrl), label: 'Core, CLI and MCP reference' },
    { href: routeToUrl('/contribute', siteBaseUrl), label: '支持与参与贡献' },
    { href: 'https://bf16.ai', label: '推理算力由 bf16.ai 提供' },
    { href: routeToUrl('/changelog', siteBaseUrl), label: '更新日志' },
  ];
  const identityLinks = projectIdentity.links.map((link) => ({
    ...link,
    href: link.href.startsWith('/') ? routeToUrl(link.href, siteBaseUrl) : link.href,
  }));
  return `<main data-prerender-fallback="true"><h1>Agentic Awesome Skills</h1><section aria-labelledby="identity-title"><h2 id="identity-title">关于 ${escapeHtml(projectIdentity.name)}</h2><p>${escapeHtml(projectIdentity.description)}</p><p>${escapeHtml(projectIdentity.licenseSummary)}</p><p>${escapeHtml(projectIdentity.nextStep)}</p><nav aria-label="项目与安装"><ul>${buildStaticLinkList(identityLinks)}</ul></nav></section><h2>为你的编码智能体准备的可复用技能。</h2><p>探索 ${catalogCount.toLocaleString('en-US')} 个可复用的 SKILL.md playbook，适用于 Claude Code、Codex、Cursor 及其他编码智能体。从 GitHub release 检出配置 AAS Core，让智能体检视完整目录、记录其选择并在本地预览计划。</p><section id="recorded-example"><h2>已记录示例 · 仅供预览</h2><p>审阅一份 MCP 合约：由智能体选定确切 ID，Core 记录并校验这一选择。在任何单独安装之前先审阅计划。</p></section><section id="get-started"><h2>从你的智能体开始</h2><nav>${buildStaticLinkList(links)}</nav></section></main>`;
}

function buildHomeFallback({ landingPages, siteBaseUrl, skills }) {
  const links = [
    { href: routeToUrl('/directory', siteBaseUrl), label: '浏览全部技能 A–Z' },
    { href: routeToUrl('/workbench', siteBaseUrl), label: '审阅 AAS 技术栈与计划' },
    { href: routeToUrl('/plugins', siteBaseUrl), label: '比较专项插件包' },
    ...landingPages.filter((page) => page.slug).map((page) => ({
      href: routeToUrl(`/topics/${encodeURIComponent(page.slug)}`, siteBaseUrl),
      label: page.h1,
    })),
  ];

  return [
    '<main data-prerender-fallback="true">',
    '<h1>为你的下一个项目找到合适的技能。</h1>',

    '<p>Explore reusable playbooks, inspect requirements and sources, and compare candidates.</p>',
    `<nav aria-label="目录入口"><ul>${buildStaticLinkList(links)}</ul></nav>`,
    `<section aria-label="目录常见问题">${buildFaqItems(`${skills.length.toLocaleString('en-US')}+`).map((item) => `<h2>${escapeHtml(item.question)}</h2><p>${escapeHtml(item.answer)}</p>`).join('')}</section>`,
    '</main>',
  ].join('');
}

export function buildPluginsFallback({ bundles, siteBaseUrl }) {
  const packs = bundles.map((bundle) => {
    const skills = bundle.skills.map((skill) => ({
      href: routeToUrl(`/skill/${encodeURIComponent(skillCatalogId(skill.id))}`, siteBaseUrl),
      label: skill.id,
    }));
    return `<section data-plugin-pack="${escapeHtml(bundle.id)}"><h2>${escapeHtml(bundle.name)}</h2><p>${escapeHtml(bundle.description)}</p><p>技能包 ID：<code>${escapeHtml(bundle.id)}</code></p><h3>包含的技能</h3><ul>${buildStaticLinkList(skills)}</ul></section>`;
  });
  return `<main data-prerender-fallback="true"><h1>AAS 技能包</h1><p>把相关技能作为一个技能包安装。</p><p>共 ${bundles.length.toLocaleString('en-US')} 个技能包。浏览技能包及其包含的技能。</p><a href="${escapeHtml(routeToUrl('/docs/plugins', siteBaseUrl))}">安装配置指南</a><p>想逐个比较技能，可用<a href="${escapeHtml(routeToUrl('/plugins/aas-core', siteBaseUrl))}">面向 Codex 与 ChatGPT 的 AAS Core 插件</a>。</p>${packs.join('')}<section><h2>使用你的技能包</h2><p>把它装进兼容的智能体，然后交给它一个任务。外部工具与服务需要各自另行配置。</p><a href="${escapeHtml(routeToUrl('/aas-core', siteBaseUrl))}">探索 AAS Core</a><a href="${escapeHtml(routeToUrl('/core', siteBaseUrl))}">浏览全部技能</a></section></main>`;
}

export function buildWorkbenchFallback({ siteBaseUrl }) {
  return `<main data-prerender-fallback="true"><h1>审阅你的智能体选了什么。</h1><p>审阅你的智能体保存的确切技能、项目画像与拟议变更。导入 <code>aas-stack.json</code>、不可变的 CLI 计划，以及可选的选择证据。</p><p>导入仅驻留内存。启用 JavaScript 即可在本浏览器导入并审阅产物。</p><section><h2>还没有可审阅的技术栈？</h2><ol><li><a href="${escapeHtml(routeToUrl('/core', siteBaseUrl))}">在目录中比较技能</a>，复制一份包含你的目标与项目信息的智能体任务简报。</li><li>Give the brief to your coding agent with AAS MCP configured. 让智能体检视你的项目并选定确切 ID；保存 <code>aas-stack.json</code> 之前先审阅它的选择。</li><li>用 CLI 校验清单并生成预览计划，然后导入这两个文件与可选的 <code>aas-selection-evidence.json</code>。</li></ol><a href="${escapeHtml(routeToUrl('/docs/aas-core', siteBaseUrl))}">配置与预览命令</a></section><section><h2>这是审阅界面，不是安装器</h2><p>本页面不会安装、应用、分享或持久化导入的产物。文件只在你主动选择后才被读取。摘要校验的是产物一致性，而非作者身份或技能适用性；目录字节不会被下载。</p></section></main>`;
}

function buildTopicFallback({ page, landingPages, curatedSkills, siteBaseUrl }) {
  const skillLinks = curatedSkills.map((skill) => ({
    href: routeToUrl(`/skill/${encodeURIComponent(skill.id)}`, siteBaseUrl),
    label: `@${safeText(skill.name) || safeText(skill.id)}`,
  }));
  const relatedLinks = landingPages
    .filter((landing) => landing.slug && landing.slug !== page.slug)
    .slice(0, 3)
    .map((landing) => ({
      href: routeToUrl(`/topics/${encodeURIComponent(landing.slug)}`, siteBaseUrl),
      label: landing.h1,
    }));

  const sections = (Array.isArray(page.sections) ? page.sections : [])
    .map((section) => `<section><h2>${escapeHtml(section.heading)}</h2><p>${escapeHtml(section.body)}</p></section>`)
    .join('');

  return [
    '<main data-prerender-fallback="true">',
    `<h1>${escapeHtml(page.h1)}</h1>`,
    `<p>${escapeHtml(page.summary)}</p>`,
    sections,
    skillLinks.length > 0 ? `<nav aria-label="推荐技能"><h2>推荐技能</h2><ul>${buildStaticLinkList(skillLinks)}</ul></nav>` : '',
    `<nav aria-label="相关专题指南"><h2>相关专题指南</h2><ul>${buildStaticLinkList(relatedLinks)}</ul></nav>`,
    '</main>',
  ].join('');
}

async function buildSkillFallback({ skill, landingPages, siteBaseUrl }, renderSkillBody) {
  const relatedLinks = getRelatedLandingPagesForSkill(landingPages, skill).map((page) => ({
    href: routeToUrl(`/topics/${encodeURIComponent(page.slug)}`, siteBaseUrl),
    label: page.h1,
  }));

  const sourcePath = path.resolve(ROOT_DIR, '../..', skill.path, 'SKILL.md');
  const skillsRoot = path.resolve(ROOT_DIR, '../../skills') + path.sep;
  if (!fs.realpathSync(sourcePath).startsWith(skillsRoot)) throw new Error(`Skill source outside catalog: ${skill.id}`);
  const body = await renderSkillBody(await fs.promises.readFile(sourcePath, 'utf8'), skill.path, routeToUrl(`/skill/${encodeURIComponent(skill.id)}`, siteBaseUrl));
  return buildPrerenderFallback({
    heading: `@${safeText(skill.name) || safeText(skill.id) || 'Skill'}`,
    description: safeText(skill.description) || '来自 Agentic Awesome Skills 的可安装技能。',
    links: [{ href: routeToUrl('/directory', siteBaseUrl), label: '全部技能 A–Z' }, ...relatedLinks],
  }).replace('</main>', () => `<article class="markdown-body">${body}</article></main>`);
}

function buildLandingMeta({ catalogCount, imageUrl, canonicalUrl }) {
  const visibleCount = Math.max(catalogCount, 0);
  const formattedCount = visibleCount > 0
    ? visibleCount.toLocaleString('en-US')
    : HOME_CATALOG_COUNT_FALLBACK.toLocaleString('en-US');
  const countLabel = `${formattedCount}+`;
  const title = 'Agentic Awesome Skills | AI 技能与 AAS Core';
  const description = `浏览收录 ${countLabel} 个可复用技能的目录，支持 Codex、Claude Code、Cursor 与 Gemini CLI。AAS Core 基于 GitHub release 检出预览计划。`;
  const catalogBaseUrl = canonicalUrl.replace(/\/$/, '');

  return {
    title,
    description,
    canonicalUrl,
    ogTitle: title,
    ogDescription: description,
    ogImage: imageUrl,
    twitterCard: 'summary_large_image',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: SITE_NAME,
        description,
        url: canonicalUrl,
        sameAs: REPOSITORY_URL,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: catalogBaseUrl,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${REPOSITORY_URL}#organization`,
        name: SITE_NAME,
        url: REPOSITORY_URL,
        sameAs: [
          'https://x.com/AASkills_',
          GITHUB_RELEASES_URL,
          HOSTED_CATALOG_URL,
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        alternateName: projectIdentity.alternateName,
        url: catalogBaseUrl,
        sameAs: REPOSITORY_URL,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: SITE_NAME,
        alternateName: projectIdentity.alternateName,
        description,
        url: REPOSITORY_URL,
        sameAs: [...new Set([canonicalUrl, HOSTED_CATALOG_URL, GITHUB_RELEASES_URL])],
        mainEntityOfPage: canonicalUrl,
        codeRepository: REPOSITORY_URL,
        applicationCategory: 'DeveloperApplication',
        isAccessibleForFree: true,
      },
    ],
  };
}

function buildHomeMeta({ catalogCount, imageUrl, canonicalUrl }) {
  const visibleCount = Math.max(catalogCount, HOME_CATALOG_COUNT_FALLBACK);
  const formattedCount = visibleCount.toLocaleString('en-US');
  const title = `技能目录 | ${formattedCount}+ 个可复用技能 | AAS`;
  const description = `探索 ${formattedCount}+ 个可复用的智能体技能。搜索、检视要求与来源，比较候选，把确切的 ID 交给你的编码智能体。`;
  const catalogBaseUrl = canonicalUrl.replace(/\/core\/?$/, '/').replace(/\/$/, '');
  const sourceCodeEntity = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: SITE_NAME,
    description: `从 GitHub release 检出配置 AAS Core 预览。本地 MCP 与 CLI 支持智能体自主选择、校验与规划，覆盖 ${formattedCount}+ 个智能体技能。`,
    url: REPOSITORY_URL,
    sameAs: [...new Set([
      canonicalUrl,
      HOSTED_CATALOG_URL,
      GITHUB_RELEASES_URL,
    ])],
    mainEntityOfPage: canonicalUrl,
    codeRepository: REPOSITORY_URL,
    applicationCategory: 'DeveloperApplication',
    keywords: [
      'AI coding assistant skills',
      'Claude Code skills',
      'Codex CLI skills',
      'Cursor skills',
      'Gemini CLI skills',
      'Antigravity skills',
      'Antigravity CLI skills',
      'GitHub AI skills repository',
      'AI agent skills GitHub',
      'AAS Core',
      'agent-selected skill stack',
      'agent stack',
      'Model Context Protocol',
      'specialized plugins',
      'SKILL.md',
    ],
    isAccessibleForFree: true,
    programmingLanguage: {
      '@type': 'ComputerLanguage',
      name: 'Markdown',
      url: 'https://en.wikipedia.org/wiki/Markdown',
    },
    license: `${REPOSITORY_URL}/blob/main/LICENSE`,
  };

  return {
    title,
    description,
    canonicalUrl,
    ogTitle: title,
    ogDescription: description,
    ogImage: imageUrl,
    twitterCard: 'summary_large_image',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: SITE_NAME,
        description,
        url: canonicalUrl,
        sameAs: REPOSITORY_URL,
        about: sourceCodeEntity,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: catalogBaseUrl,
        },
        mainEntity: {
          '@type': 'ItemList',
          name: `${SITE_NAME} catalog`,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${REPOSITORY_URL}#organization`,
        name: SITE_NAME,
        url: REPOSITORY_URL,
        sameAs: [
          'https://x.com/AASkills_',
          GITHUB_RELEASES_URL,
          HOSTED_CATALOG_URL,
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: catalogBaseUrl,
        sameAs: REPOSITORY_URL,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${catalogBaseUrl}/core/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      sourceCodeEntity,
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        url: canonicalUrl,
        mainEntity: buildFaqItems(`${formattedCount}+`).map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function buildSkillMeta({ skill, imageUrl, canonicalUrl }) {
  const safeName = safeText(skill.name) || '未命名技能';
  const safeCategory = safeText(skill.category) || '工具';
  const safeSource = safeText(skill.source) || '社区贡献者';
  const title = `${safeName} | ${SITE_NAME}`;
  const description = buildSkillDescription(skill);

  return {
    title,
    description,
    canonicalUrl,
    ogTitle: `@${safeName} | ${SITE_NAME}`,
    ogDescription: description,
    ogImage: imageUrl,
    twitterCard: 'summary',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': canonicalUrl,
      name: `@${safeName}`,
      applicationCategory: safeCategory,
      description,
      url: canonicalUrl,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
      keywords: [safeCategory, safeSource],
      inLanguage: 'en',
      operatingSystem: 'Cross-platform',
      isPartOf: {
        '@type': 'CollectionPage',
        name: SITE_NAME,
      },
    },
  };
}

function buildPluginsMeta({ pluginCount, imageUrl, canonicalUrl }) {
  const countLabel = pluginCount > 0 ? `${pluginCount.toLocaleString('en-US')} ` : '';
  const description = `比较 ${countLabel}个面向编码、设计、数据与自动化的专项插件包。查看包含的技能、范围与安装配置指南。`;

  return {
    title: `AAS 专项插件 | ${countLabel}AI 编码工作流技能包`,
    description,
    canonicalUrl,
    ogTitle: 'AAS Specialized Plugins | AI coding workflow packs',
    ogDescription: description,
    ogImage: imageUrl,
    twitterCard: 'summary_large_image',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'AAS Specialized Plugins',
        description,
        url: canonicalUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: canonicalUrl.replace(/\/plugins\/?$/, ''),
          sameAs: REPOSITORY_URL,
        },
        mainEntity: {
          '@type': 'ItemList',
          name: 'AAS specialized plugin packs',
          numberOfItems: pluginCount,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${REPOSITORY_URL}#organization`,
        name: SITE_NAME,
        url: REPOSITORY_URL,
      },
    ],
  };
}

function buildWorkbenchMeta({ imageUrl, canonicalUrl }) {
  const title = 'AAS Core 技术栈审阅 | Agentic Awesome Skills';
  const description = '在浏览器本地审阅 AAS Core 技术栈清单与不可变的预览计划。导入仅驻留内存，不会安装或应用任何更改。';
  const catalogBaseUrl = canonicalUrl.replace(/\/workbench\/?$/, '');
  const catalogRootUrl = `${catalogBaseUrl}/`;
  const sourceCodeEntity = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: SITE_NAME,
    description: 'AAS Core、其本地 MCP 与 CLI，以及配套技能目录与注册表证据的权威来源。',
    url: REPOSITORY_URL,
    sameAs: [canonicalUrl, catalogRootUrl, GITHUB_RELEASES_URL],
    mainEntityOfPage: canonicalUrl,
    codeRepository: REPOSITORY_URL,
    applicationCategory: 'DeveloperApplication',
    isAccessibleForFree: true,
    license: `${REPOSITORY_URL}/blob/main/LICENSE`,
  };

  return {
    title,
    description,
    canonicalUrl,
    ogTitle: title,
    ogDescription: description,
    ogImage: imageUrl,
    twitterCard: 'summary_large_image',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Agentic Awesome Skills Workbench',
        headline: '审阅你的智能体选了什么',
        description,
        url: canonicalUrl,
        mainEntityOfPage: canonicalUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: catalogBaseUrl,
          sameAs: REPOSITORY_URL,
        },
        about: sourceCodeEntity,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: catalogRootUrl },
          { '@type': 'ListItem', position: 2, name: 'Skill Workbench', item: canonicalUrl },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${REPOSITORY_URL}#organization`,
        name: SITE_NAME,
        url: REPOSITORY_URL,
        sameAs: [
          'https://x.com/AASkills_',
          GITHUB_RELEASES_URL,
          catalogRootUrl,
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: catalogBaseUrl,
        sameAs: REPOSITORY_URL,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${catalogBaseUrl}/core/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      sourceCodeEntity,
    ],
  };
}

function buildTopicLandingMeta({ page, featuredSkills = [], imageUrl, canonicalUrl }) {
  const catalogBaseUrl = canonicalUrl.replace(/\/topics\/[^/]+\/?$/, '');
  const keywords = Array.isArray(page.keywords) ? page.keywords.join(', ') : '';
  const sourceCodeEntity = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: SITE_NAME,
    description: '从 GitHub release 检出配置 AAS Core 预览，获得本地目录访问、智能体自主选择与计划预览。',
    url: REPOSITORY_URL,
    sameAs: [...new Set([
      canonicalUrl,
      HOSTED_CATALOG_URL,
      GITHUB_RELEASES_URL,
    ])],
    mainEntityOfPage: canonicalUrl,
    codeRepository: REPOSITORY_URL,
    applicationCategory: 'DeveloperApplication',
    keywords: [
      ...(Array.isArray(page.keywords) ? page.keywords : []),
      'specialized plugins',
      'SKILL.md',
    ],
    isAccessibleForFree: true,
    programmingLanguage: {
      '@type': 'ComputerLanguage',
      name: 'Markdown',
      url: 'https://en.wikipedia.org/wiki/Markdown',
    },
    license: `${REPOSITORY_URL}/blob/main/LICENSE`,
  };

  return {
    title: page.title,
    description: page.description,
    canonicalUrl,
    ogTitle: page.title,
    ogDescription: page.description,
    ogImage: imageUrl,
    twitterCard: 'summary_large_image',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: page.h1,
        headline: page.h1,
        description: page.description,
        url: canonicalUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: catalogBaseUrl,
          sameAs: REPOSITORY_URL,
        },
        about: sourceCodeEntity,
        keywords,
        mainEntity: {
          '@type': 'ItemList',
          name: `${page.eyebrow} recommended skills`,
          numberOfItems: featuredSkills.length || (Array.isArray(page.sections) ? page.sections.length : 0),
          itemListElement: featuredSkills.length > 0
            ? featuredSkills.map((skill, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: safeText(skill.name) || safeText(skill.id),
              description: safeText(skill.description),
              url: routeToUrl(`/skill/${encodeURIComponent(skill.id)}`, catalogBaseUrl),
            }))
            : (Array.isArray(page.sections) ? page.sections.map((section, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: section.heading,
              description: section.body,
            })) : []),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: SITE_NAME,
            item: HOSTED_CATALOG_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: page.h1,
            item: canonicalUrl,
          },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${REPOSITORY_URL}#organization`,
        name: SITE_NAME,
        url: REPOSITORY_URL,
        sameAs: [
          'https://x.com/AASkills_',
          GITHUB_RELEASES_URL,
          HOSTED_CATALOG_URL,
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: catalogBaseUrl,
        sameAs: REPOSITORY_URL,
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${catalogBaseUrl}/core/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      sourceCodeEntity,
    ],
  };
}

export function applySeoMeta(templateHtml, meta) {
  let output = templateHtml;
  const title = safeText(meta.title);
  const description = safeText(meta.description);
  const canonical = safeText(meta.canonicalUrl);
  const ogTitle = safeText(meta.ogTitle || title);
  const ogDescription = safeText(meta.ogDescription || description);
  const ogImage = safeText(meta.ogImage);

  output = setTitleTag(output, title);
  output = setMetaTag(output, 'name', 'description', description);
  output = setMetaTag(output, 'property', 'og:type', 'website');
  output = setMetaTag(output, 'property', 'og:title', ogTitle);
  output = setMetaTag(output, 'property', 'og:description', ogDescription);
  output = setMetaTag(output, 'property', 'og:site_name', SITE_NAME);
  output = setMetaTag(output, 'property', 'og:url', canonical);
  output = setMetaTag(output, 'name', 'twitter:card', safeText(meta.twitterCard || 'summary'));
  output = setMetaTag(output, 'name', 'twitter:title', ogTitle);
  output = setMetaTag(output, 'name', 'twitter:description', ogDescription);
  output = setMetaTag(output, 'name', 'twitter:image:alt', `${ogTitle} preview`);
  output = setMetaTag(output, 'property', 'og:image', ogImage);
  output = setMetaTag(output, 'name', 'twitter:image', ogImage);
  output = setLinkTag(output, 'canonical', canonical);
  output = setJsonLdTag(output, meta.jsonLd);
  return output;
}

// Apply the tag matching and insertion rules once for the repeated skill template.
export function compileSkillTemplate(template) {
  const keys = ['title', 'description', 'canonicalUrl', 'ogTitle', 'ogDescription', 'ogImage', 'twitterCard'];
  const slots = Object.fromEntries(keys.map((key) => [key, `__SEO_${key}__`]));
  const shell = applySeoMeta(template, { ...slots, jsonLd: '__SEO_jsonLd__' });
  const parts = shell.replace('"__SEO_jsonLd__"', '__SEO_jsonLd__').split(/__SEO_([a-zA-Z]+)__/g);
  return (meta) => {
    const json = escapeScriptJson(JSON.stringify(meta.jsonLd));
    // String.replace interprets dollar substitutions in the original tag setters.
    if (template.includes('__SEO_') || json.includes('$') || keys.some((key) => !meta[key] || meta[key].includes('$'))) {
      return applySeoMeta(template, meta);
    }
    const values = Object.fromEntries(keys.map((key) => [key, escapeHtml(safeText(meta[key]))]));
    values.jsonLd = json;
    let html = parts[0];
    for (let i = 1; i < parts.length; i += 2) {
      html += values[parts[i]] + parts[i + 1];
    }
    return html;
  };
}

async function writePrerenderedRoute(routePath, template, meta, fallbackHtml = '') {
  const filePath = routeToFilePath(routePath);
  const html = typeof template === 'function' ? template(meta) : applySeoMeta(template, meta);
  const rendered = setRootFallback(html, fallbackHtml);
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  await fs.promises.writeFile(filePath, rendered, 'utf-8');
}

function readCatalog() {
  if (!fs.existsSync(SKILLS_PATH)) {
    throw new Error(`Skills catalog not found at ${SKILLS_PATH}`);
  }

  const raw = fs.readFileSync(SKILLS_PATH, 'utf-8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error('Skills catalog must be an array.');
  }

  return parsed;
}

function readSeoLandingPages() {
  if (!fs.existsSync(SEO_LANDING_PAGES_PATH)) {
    return [];
  }

  const raw = fs.readFileSync(SEO_LANDING_PAGES_PATH, 'utf-8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error('SEO landing pages data must be an array.');
  }

  return parsed;
}

async function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`Built index file not found at ${TEMPLATE_PATH}. Run npm run build before prerender.`);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
  const skills = readCatalog();
  const landingPages = readSeoLandingPages();
  const siteBaseUrl = getSiteBaseUrl();
  const topCount = parseCount(process.env.PRERENDER_TOP_SKILL_COUNT || process.env.TOP_SKILL_COUNT, 180);
  const topSkillPaths = selectTopSkillEntries(skills, topCount);
  const skillMap = new Map(skills.map((skill) => [skill.id, skill]));
  const topSkillSet = new Set(topSkillPaths.map((routePath) => routePath.replace(/^\/skill\//, '')));
  const socialImage = `${siteBaseUrl.replace(/\/+$/, '')}/${PRERENDER_SOCIAL_IMAGE}`;
  const docs = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src/data/docs.json'), 'utf8'));
  const docsMetadata = getDocsMetadata();
  const socialGuides = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src/data/docs-social.json'), 'utf8'));
  const docsNavigation = `<nav aria-label="文档">${docs.map((doc) => `<p><a href="${escapeHtml(routeToUrl(`/docs/${doc.slug}`, siteBaseUrl))}">${escapeHtml(doc.title)}</a></p>`).join('')}</nav>`;
  for (const doc of [null, ...docs]) {
    const metadata = doc ? docsMetadata[doc.slug] : null;
    const routePath = doc ? `/docs/${doc.slug}` : '/docs';
    const title = `${doc?.title || 'Documentation'} | ${SITE_NAME}`;
    const content = doc ? fs.readFileSync(path.join(ROOT_DIR, `../../docs/users/${doc.slug}.md`), 'utf8') : '';
    const sourceRoot = `${REPOSITORY_URL}/blob/${metadata?.commit || 'main'}/`;
    const fallback = doc ? renderToStaticMarkup(createElement(Markdown, {
      remarkPlugins: [remarkGfm, remarkHeadings],
      urlTransform: (url, key) => {
        if (key === 'href' && url.startsWith('#')) return `${routeToUrl(routePath, siteBaseUrl)}${url}`;
        if (/^https?:\/\//i.test(url) || (key === 'href' && /^mailto:/i.test(url))) return url;
        if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//') || url.includes('\\')) return '';
        const resolved = new URL(url, `${sourceRoot}docs/users/${doc.slug}.md`);
        if (!resolved.href.startsWith(sourceRoot)) return '';
        const match = resolved.pathname.match(/\/docs\/users\/([^/]+)\.md$/);
        if (key === 'href' && match && docs.some((entry) => entry.slug === match[1])) return `${routeToUrl(`/docs/${match[1]}`, siteBaseUrl)}${resolved.hash}`;
        return key === 'src' ? resolved.href.replace(`${REPOSITORY_URL}/blob/`, 'https://raw.githubusercontent.com/sickn33/agentic-awesome-skills/') : resolved.href;
      },
    }, content)) : `<h1>文档</h1><p>从 AAS Core 开始，探索各宿主集成，把技能用起来。</p>${docsNavigation}`;
    await writePrerenderedRoute(routePath, template, {
      title,
      description: doc ? doc.description : 'Find Agentic Awesome Skills setup guides, agent integrations, security guidance, and practical workflows. Learn how to discover, select, and use reusable skills.',
      canonicalUrl: routeToUrl(routePath, siteBaseUrl),
      ogImage: doc && socialGuides.includes(doc.slug) ? `${siteBaseUrl.replace(/\/+$/, '')}/social/docs/${doc.slug}.png` : socialImage,
      jsonLd: [{
        '@context': 'https://schema.org',
        '@type': doc ? ['WebPage', 'TechArticle'] : 'WebPage',
        name: title,
        headline: title,
        ...(metadata ? { dateModified: metadata.modified, version: metadata.commit } : {}),
        description: doc ? doc.description : 'Find Agentic Awesome Skills setup guides, agent integrations, security guidance, and practical workflows. Learn how to discover, select, and use reusable skills.',
        url: routeToUrl(routePath, siteBaseUrl),
        mainEntityOfPage: routeToUrl(routePath, siteBaseUrl),
      }, {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: routeToUrl('/', siteBaseUrl) },
          { '@type': 'ListItem', position: 2, name: 'Documentation', item: routeToUrl('/docs', siteBaseUrl) },
          ...(doc ? [{ '@type': 'ListItem', position: 3, name: doc.title, item: routeToUrl(routePath, siteBaseUrl) }] : []),
        ],
      }],
    }, `<main><a href="${escapeHtml(routeToUrl('/docs', siteBaseUrl))}">Documentation</a>${fallback}</main>`);
  }

  const landingCanonical = routeToUrl('/', siteBaseUrl);
  const landingMeta = buildLandingMeta({
    catalogCount: skills.length,
    imageUrl: socialImage,
    canonicalUrl: landingCanonical,
  });
  await writePrerenderedRoute('/', template, landingMeta, buildLandingFallback({ siteBaseUrl, catalogCount: skills.length }));


  const homeCanonical = routeToUrl('/core', siteBaseUrl);
  const homeMeta = buildHomeMeta({
    catalogCount: skills.length,
    imageUrl: socialImage,
    canonicalUrl: homeCanonical,
  });
  await writePrerenderedRoute('/core', template, homeMeta, buildHomeFallback({ landingPages, siteBaseUrl, skills }));

  const directoryLinks = [...skills].sort((a, b) => a.id.localeCompare(b.id, 'en')).map((skill) => ({ href: routeToUrl(`/skill/${encodeURIComponent(skill.id)}`, siteBaseUrl), label: skill.id }));
  await writePrerenderedRoute('/directory', template, {
    title: 'All skills A–Z | Agentic Awesome Skills',
    description: '浏览按字母序排列的可复用 AI 智能体技能完整目录。',
    canonicalUrl: routeToUrl('/directory', siteBaseUrl), ogImage: socialImage, jsonLd: [],
  }, `<main><h1>全部技能 A–Z</h1><p>浏览按字母序排列的可复用 AI 智能体技能完整目录。</p><a href="${escapeHtml(homeCanonical)}">搜索并筛选目录</a><ul>${buildStaticLinkList(directoryLinks)}</ul></main>`);
  // Shared selections are client state, but their entry route must remain reachable.
  await writePrerenderedRoute('/share', setMetaTag(template, 'name', 'robots', 'noindex, follow'), { ...homeMeta, title: 'Shared skill selection | Agentic Awesome Skills', description: 'Inspect a shared skill selection and prepare a brief for your coding agent.', canonicalUrl: routeToUrl('/share', siteBaseUrl), jsonLd: [] }, '<main><h1>Shared skill selection</h1><p>Open the selection in the catalog.</p></main>');
  const notFound = setRootFallback(applySeoMeta(template, {
    title: 'Page not found | Agentic Awesome Skills', description: 'The requested catalog page does not exist.',
    canonicalUrl: routeToUrl('/404', siteBaseUrl), ogImage: socialImage, jsonLd: [],
  }), '<main><h1>页面未找到</h1><p>请求的目录页不存在，或者已经移动。</p><a href="' + escapeHtml(homeCanonical) + '">浏览技能</a></main>');
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), setMetaTag(notFound, 'name', 'robots', 'noindex, follow'));

  const informationPages = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'src/data/informationPages.json'), 'utf8'));
  for (const page of informationPages) {
    const action = page.action
      ? `<a href="${escapeHtml(page.action.href)}">${escapeHtml(page.action.label)}</a>`
      : '';
    const fallback = `<main><p>${escapeHtml(page.title)}</p><h1>${escapeHtml(page.intro)}</h1><p>${escapeHtml(page.lede)}</p>${action}${page.sections.map((section, index) => `<section id="section-${index}"><h2>${escapeHtml(section.title)}</h2><p>${escapeHtml(section.body)}</p>${section.links.map((link) => `<a href="${escapeHtml(link.href.startsWith('/') ? routeToUrl(link.href, siteBaseUrl) : link.href)}">${escapeHtml(link.label)}</a>`).join(' ')}</section>`).join('')}</main>`;
    await writePrerenderedRoute(page.path, template, {
      title: `${page.title} | ${SITE_NAME}`,
      description: page.description,
      canonicalUrl: routeToUrl(page.path, siteBaseUrl),
      ogImage: socialImage,
      jsonLd: [{
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: page.title,
        headline: page.title,
        description: page.description,
        url: routeToUrl(page.path, siteBaseUrl),
        mainEntityOfPage: routeToUrl(page.path, siteBaseUrl),
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: siteBaseUrl,
        },
      }],
    }, fallback);
  }

  const editorialBundles = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, '../../data/editorial-bundles.json'), 'utf8')).bundles;
  const pluginsCanonical = routeToUrl('/plugins', siteBaseUrl);
  const pluginsMeta = buildPluginsMeta({
    pluginCount: editorialBundles.length,
    imageUrl: socialImage,
    canonicalUrl: pluginsCanonical,
  });
  await writePrerenderedRoute('/plugins', template, pluginsMeta, buildPluginsFallback({ bundles: editorialBundles, siteBaseUrl }));

  const workbenchCanonical = routeToUrl('/workbench', siteBaseUrl);
  const workbenchMeta = buildWorkbenchMeta({
    imageUrl: socialImage,
    canonicalUrl: workbenchCanonical,
  });
  await writePrerenderedRoute('/workbench', template, workbenchMeta, buildWorkbenchFallback({ siteBaseUrl }));

  for (const page of landingPages) {
    if (!page?.slug) {
      continue;
    }

    const routePath = `/topics/${encodeURIComponent(page.slug)}`;
    const canonicalUrl = routeToUrl(routePath, siteBaseUrl);
    const curatedSkills = getCuratedSkillsForLandingPage(page, skills, skillMap);
    const landingMeta = buildTopicLandingMeta({
      page,
      featuredSkills: curatedSkills,
      imageUrl: socialImage,
      canonicalUrl,
    });
    await writePrerenderedRoute(
      routePath,
      template,
      landingMeta,
      buildTopicFallback({ page, landingPages, curatedSkills, siteBaseUrl }),
    );
  }

  const allSkillPaths = skills
    .filter((skill) => skill && skill.id)
    .map((skill) => `/skill/${encodeURIComponent(skill.id)}`)
    .sort();

  const skillTemplate = compileSkillTemplate(template);
  await renderSkillRoutes(allSkillPaths, async (skillRoute, render) => {
    const decodedId = decodeURIComponent(skillRoute.replace(/^\/skill\//, ''));
    const skill = skillMap.get(decodedId);
    if (!skill) return;

    const canonicalUrl = routeToUrl(skillRoute, siteBaseUrl);
    const skillMeta = buildSkillMeta({
      skill,
      isPriority: topSkillSet.has(encodeURIComponent(decodedId)),
      imageUrl: socialImage,
      canonicalUrl,
    });
    await writePrerenderedRoute(
      skillRoute,
      skillTemplate,
      skillMeta,
      await buildSkillFallback({ skill, landingPages, siteBaseUrl }, render),
    );
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
