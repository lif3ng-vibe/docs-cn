import { Link, Navigate, useLocation } from 'react-router';
import { XLogo, GithubLogo, BookOpen } from '@phosphor-icons/react';
import AgentSetup from '../components/AgentSetup';
import { HomeSupporters } from '../components/HomeSupporters';
import './Landing.css';
import './LandingPolish.css';
import { WorkflowDemo } from '../components/WorkflowDemo';
import { buildLandingMeta, getCatalogCountLabel } from '../utils/seo';
import { usePageMeta } from '../hooks/usePageMeta';
import projectIdentity from '../data/projectIdentity.json';

export function Landing() {
  const { hash } = useLocation();
  const catalogCount = typeof __CATALOG_COUNT__ === 'number' ? __CATALOG_COUNT__ : 0;
  usePageMeta(buildLandingMeta(catalogCount));
  if (hash === '#recorded-example' || hash === '#get-started') {
    return <Navigate replace to={hash === '#recorded-example' ? '/aas-core/#recorded-example' : '/aas-core/#connect'} />;
  }
  return <div className="brand-home">
    <section className="brand-hero brand-wrap" aria-labelledby="hero-title">
      <div><h1 id="hero-title">你的智能体。<br /><span className="hero-accent">配对的技能。</span></h1><p>探索 {getCatalogCountLabel(catalogCount)} 个可复用的 AI 智能体技能，适用于 Claude Code、Codex、Cursor 及其他编码智能体。</p><div className="action-row"><Link className="brand-button" to="/core/">浏览技能</Link><Link className="text-action" to="/docs/">快速上手</Link><Link className="text-action" to="/plugins/">浏览技能包</Link></div></div>
      <figure className="brand-video"><video controls playsInline preload="none" poster={`${import.meta.env.BASE_URL}videos/aas-introduction-v3-poster.jpg`} aria-label="AAS 介绍视频"><source src="https://aaskills.tech/videos/aas-introduction-v3.mp4" type="video/mp4" /><a href="https://aaskills.tech/videos/aas-introduction-v3.mp4">观看介绍视频</a></video><figcaption>AAS 40 秒速览</figcaption></figure>
    </section>
    <section className="home-identity brand-wrap" aria-labelledby="identity-title">
      <h2 id="identity-title">关于 {projectIdentity.name}</h2>
      <p>{projectIdentity.description}</p>
      <p>{projectIdentity.licenseSummary}</p>
      <p>{projectIdentity.nextStep}</p>
      <nav aria-label="项目与安装">
        {projectIdentity.links.map((link) => link.href.startsWith('/')
          ? <Link key={link.href} to={link.href}>{link.label}</Link>
          : <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>
    </section>
    <div className="brand-wrap"><AgentSetup /></div>
    <section className="home-story brand-wrap" aria-labelledby="method-title">
      <div className="home-section-head"><span className="home-eyebrow">AAS 是什么？</span><h2 id="method-title">一套指令。<br /><span>拿来即用。</span></h2><p>技能是一个装着指令的文件，附带示例与资源。你的智能体读懂它，就能照着执行任务。</p><Link className="text-action" to="/docs/getting-started/">技能如何工作</Link></div>
      <img className="skill-editorial-art" src={`${import.meta.env.BASE_URL}illustrations/aas-skill-manual.png`} alt="一本可复用的 SKILL.md 手册，附带示例与资源，适用于 Codex、Claude Code、Cursor、T3 Code 与 Antigravity。" width="1200" height="1080" />
    </section>
    <section className="home-start brand-wrap" aria-labelledby="start-title"><WorkflowDemo /><div className="workflow-copy"><div className="home-section-head"><h2 id="start-title">你的智能体。<br />你的工作流。</h2></div><ol className="start-steps"><li><span>01</span><h3>选择技能</h3><p>通过 Core 询问你的智能体，或直接挑一个技能包。</p><Link to="/aas-core/">了解 Core</Link></li><li><span>02</span><h3>装进你的智能体</h3><p>把选好的技能安装到你的应用里。</p><Link to="/docs/">安装配置指南</Link></li><li><span>03</span><h3>交给它一个任务</h3><p>智能体照指令行事，结果由你审核。</p><Link to="/docs/getting-started/">使用指南</Link></li></ol></div></section>
    <section className="home-choice" aria-labelledby="choice-title"><div className="brand-wrap"><div className="home-section-head"><h2 id="choice-title">从你的任务出发</h2></div><div className="home-choice-options"><article><img className="choice-art" src={`${import.meta.env.BASE_URL}illustrations/aas-core.png`} alt="AAS Core：一份可供审核的选择清单，含技能 ID、目录版本与项目目标。" width="1100" height="760" loading="lazy" /><span className="home-eyebrow">AAS Core</span><h3>让智能体去找</h3><p>智能体负责找技能，Core 校验所选结果，交你审核。</p><Link className="brand-button" to="/aas-core/">探索 Core</Link></article><article><img className="choice-art" src={`${import.meta.env.BASE_URL}illustrations/aas-packs.png`} alt="AAS 技能包：相关技能手册汇成一个合集。" width="1100" height="760" loading="lazy" /><span className="home-eyebrow">AAS 技能包</span><h3>安装一整个合集</h3><p>相关技能按任务成组，一次装齐。</p><Link className="text-action" to="/plugins/">浏览技能包</Link></article></div></div></section>
    <section className="home-open"><div className="brand-wrap"><h2>开源。<br /><span>任你在此基础上构建。</span></h2><div className="open-actions"><p>看看代码，把它变成你的。</p><div className="open-links"><a className="open-github" href="https://github.com/sickn33/agentic-awesome-skills"><GithubLogo size={32} weight="fill" aria-hidden="true"/><span><strong>在 GitHub 查看</strong><small>sickn33 / agentic-awesome-skills</small></span></a><Link className="open-license" to="/trust/"><BookOpen size={22} aria-hidden="true"/><span>来源与许可</span></Link></div></div></div></section>
    <HomeSupporters />
    <section className="home-faq brand-wrap" aria-labelledby="faq-title">
      <header className="faq-heading"><h2 id="faq-title">常见问题</h2><Link className="text-action" to="/docs/">阅读指南</Link></header>
      <div className="faq-answers">
        <article><h3>AAS 能给我的智能体带来什么？</h3><p>针对具体任务的可复用指令，附带示例与资源。你的智能体读懂它们，就能应用到你的项目上。</p></article>
        <article><h3>可以用哪些智能体？</h3><p>AAS 支持 Codex、Claude Code、Cursor 以及其他能读取技能文件的智能体。在 Codex 里，你既可以单独安装 <Link to="/docs/codex-cli-skills/">Codex 技能</Link>，也可以从 <Link to="/docs/plugins/">Codex 插件</Link>中挑选。</p></article>
        <article><h3>需要装下整个技能库吗？</h3><p>不需要。装几个技能或一个技能包就够了。想先货比三家，可以试试 <Link to="/plugins/aas-core/">面向 Codex 与 ChatGPT 的 AAS Core 插件</Link>。</p></article>
        <article><h3>可以改这些指令吗？</h3><p>可以。技能就是可读的文件。在尊重其许可与署名要求的前提下，尽管按你的项目改。</p></article>
      </div>
    </section>
    <section className="brand-wrap founder-strip" aria-label="项目"><a href="https://github.com/sickn33" className="founder-profile"><img src={`${import.meta.env.BASE_URL}maintainer-avatar.jpg`} alt="sickn33" width="64" height="64" /><span><span>维护者</span><strong>@sickn33</strong></span></a><nav className="founder-links" aria-label="AAS 与 Nick 的 X 账号"><a className="founder-social" href="https://x.com/AASkills_" target="_blank" rel="noopener noreferrer" aria-label="在 X 上关注 AAS（@AASkills_）"><XLogo size={28} aria-hidden="true"/><span><strong>关注 AAS</strong><small>@AASkills_</small></span></a><a className="founder-social" href="https://x.com/sickn33" target="_blank" rel="noopener noreferrer" aria-label="在 X 上关注 Nick（@sickn33）"><XLogo size={28} aria-hidden="true"/><span><strong>关注 Nick</strong><small>@sickn33</small></span></a><Link className="founder-about" to="/contribute/">参与贡献 AAS</Link></nav></section>
  </div>;
}
export default Landing;
