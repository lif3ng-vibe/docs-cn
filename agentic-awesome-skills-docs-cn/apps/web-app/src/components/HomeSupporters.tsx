import { Link } from 'react-router';
import { Heart } from '@phosphor-icons/react';
import pages from '../data/informationPages.json';
const sponsors = pages.find(page=>page.path==='/sponsors/')!;
const identities = [['Codex','openai.svg'],['Vercel','vercel-mark.svg'],['Snyk','snyk-mark.svg'],['Atlas Cloud','atlas-mark.svg'],['BrowserStack','browserstack-mark.svg']];
export function HomeSupporters() {
  return <section className="home-supporters" aria-label="支持 AAS"><div className="brand-wrap">
    <div className="supporter-invitation"><div><h2>支持 AAS<span>。</span></h2><p>资助维护、技能评审与版本发布。</p></div><div className="action-row"><a className="support-cta support-sponsor" href="https://github.com/sponsors/sickn33"><Heart size={28} aria-hidden="true"/><span><strong>赞助 AAS</strong><small>GitHub Sponsors</small></span></a><a className="support-cta support-coffee" href="https://buymeacoffee.com/sickn33"><img src={`${import.meta.env.BASE_URL}sponsors/buy-me-a-coffee.svg`} width="28" height="40" alt=""/><span><strong>Buy me a coffee</strong><small>支持 Nick</small></span></a></div></div>
    <div className="supporters-label"><span>基础设施与工具支持者</span><Link to="/sponsors/">了解支持者</Link></div><div className="home-supporter-logos">{identities.map(([name,file],index)=><a key={name} href={sponsors.sections[index+2].links[0].href} aria-label={sponsors.sections[index+2].title}><img src={`${import.meta.env.BASE_URL}sponsors/${file}`} alt="" width="36" height="36"/><span>{name}</span></a>)}</div><p className="supporter-note">实物支持：工具、访问权限与额度。<a href="https://bf16.ai">推理算力由 bf16.ai 提供</a></p>
  </div></section>;
}
