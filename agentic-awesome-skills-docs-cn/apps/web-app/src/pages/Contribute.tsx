import { Link } from 'react-router';
import { GithubLogo, Heart, BookOpen, Code, ChatCircle, FileText } from '@phosphor-icons/react';
import { usePageMeta } from '../hooks/usePageMeta';
import pages from '../data/informationPages.json';
import './Contribute.css';
const repo = 'https://github.com/sickn33/agentic-awesome-skills';
const sponsorPage = pages.find(page => page.path === '/sponsors/')!;
const supporters = [['Codex','openai.svg'],['Vercel','vercel-mark.svg'],['Snyk','snyk-mark.svg'],['Atlas Cloud','atlas-mark.svg'],['BrowserStack','browserstack-mark.svg']];
const contributions = [
  { title: '分享一个技能', text: '把你在用的方法变成可复用的指令，附上示例、要求与来源致谢。', href: `${repo}/blob/main/docs/contributors/skill-template.md`, label: '打开技能模板', Icon: FileText },
  { title: '改进指南', text: '把某一步讲清楚、补一个能跑的示例，或翻译一篇指南。可以直接在 GitHub 上提议修改。', href: `${repo}/tree/main/docs`, label: '浏览文档', Icon: BookOpen },
  { title: '改进代码', text: '修一个 bug，或改进安装器、目录或 Core。先开一个 issue，让改动保持聚焦。', href: `${repo}/issues`, label: '浏览开放 issue', Icon: Code },
  { title: '测试并反馈', text: '在你的智能体里试用技能。可复现的问题请提报告；疑问和早期想法去 Discussions。', href: `${repo}/discussions`, label: '参与讨论', Icon: ChatCircle },
];
export default function Contribute() {
  usePageMeta({title:'支持与参与贡献 | AAS',description:'赞助 AAS、贡献技能与代码、改进指南或帮助测试本项目。',canonicalPath:'/contribute/', jsonLd: (url: string) => ({ '@context': 'https://schema.org', '@type': 'WebPage', name: '支持与参与贡献', url })});
  return <div className="contribute-page brand-wrap">
    <header className="contribute-hero"><div><h1>支持 AAS。<br/><span>参与共建 AAS。</span></h1><p>赞助维护、分享技能，或改进本项目。</p><div className="contribute-actions"><a className="contribute-button primary" href="#sponsor">赞助 AAS</a><a className="contribute-button secondary" href="#contribute">参与方式</a></div></div><div className="contribute-maintainer"><img src={`${import.meta.env.BASE_URL}maintainer-avatar.jpg`} width="96" height="96" alt=""/><div><span>独立维护者</span><a href="https://github.com/sickn33">Nick · @sickn33</a></div><p>由社区贡献与注明来源的上游工作共同构建。</p><Link to="/trust/">信任与透明</Link></div></header>
    <section className="contribute-funding" id="sponsor" aria-labelledby="funding-title"><div><h2 id="funding-title">赞助 AAS</h2><p>资金支持用于日常维护、技能评审与版本发布。</p></div><div className="contribute-funding-actions"><a className="funding-link funding-github" href="https://github.com/sponsors/sickn33"><Heart size={32} aria-hidden="true"/><span><strong>赞助 AAS</strong><small>通过 GitHub Sponsors</small></span></a><a className="funding-link funding-coffee" href="https://buymeacoffee.com/sickn33"><img src={`${import.meta.env.BASE_URL}sponsors/buy-me-a-coffee.svg`} width="32" height="40" alt=""/><span><strong>Buy me a coffee</strong><small>支持维护者</small></span></a></div></section>
    <section className="contribute-work" id="contribute" aria-labelledby="contribute-title"><header><h2 id="contribute-title">参与方式</h2></header><div className="contribute-paths">{contributions.map(({title,text,href,label,Icon})=><article key={title}><Icon size={28} aria-hidden="true"/><h3>{title}</h3><p>{text}</p><a href={href}>{label}</a></article>)}</div></section>
    <section className="contribute-process" aria-labelledby="process-title"><div><h2 id="process-title">提交贡献</h2><a className="contribute-button secondary" href={`${repo}/blob/main/CONTRIBUTING.md`}><GithubLogo size={20} aria-hidden="true"/>阅读贡献者指南</a></div><ol><li><h3>选定一个改动</h3><p>先查看现有 issue 与技能。较大的改动先讨论再动手。</p></li><li><h3>让改动可评审</h3><p>使用技能模板，保留署名，并测试你的改动。说清楚它能做什么、边界在哪里。</p></li><li><h3>发起 pull request</h3><p>遵循贡献清单，并允许维护者修改。评审与自动化检查都在 GitHub 上进行。</p></li></ol></section>
    <section className="contribute-supporters" aria-labelledby="supporters-title"><header><h2 id="supporters-title">基础设施与工具支持者</h2><p>通过开源计划获得的工具、平台访问与额度。与资金赞助分开。</p></header><div>{supporters.map(([name,file],index)=><a key={name} href={sponsorPage.sections[index+2].links[0].href}><img src={`${import.meta.env.BASE_URL}sponsors/${file}`} alt="" width="40" height="40"/><span>{name}</span></a>)}</div><Link to="/sponsors/">认识支持者</Link></section>
    <aside className="contribute-report"><div><h2>发现了问题？</h2><p>请附上相关技能或工具、你用的智能体，以及复现步骤。</p></div><div><a href={`${repo}/issues/new/choose`}>报告 issue</a><a href={`${repo}/security/advisories/new`}>私下报告安全漏洞</a></div></aside>
  </div>;
}
