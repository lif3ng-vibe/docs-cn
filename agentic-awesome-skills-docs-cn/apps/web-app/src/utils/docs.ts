import docs from '../data/docs.json';
import { catalogVersion, releaseFileUrl } from './catalogRelease';

export function docsUrl(url: string, source: string, image = false): string {
  // 镜像：指向原站自身的绝对链接改写为当前部署的内部路由（子路径安全）
  const hosted = url.match(/^https?:\/\/aaskills\.tech(\/.*)$/i);
  if (!image && hosted) return `${import.meta.env.BASE_URL.replace(/\/$/, '')}${hosted[1]}`;
  if (/^https?:\/\//i.test(url) || (!image && /^mailto:/i.test(url))) return url;
  if (url.startsWith('#')) return image ? '' : `${import.meta.env.BASE_URL}docs/${source}/${url}`;
  const releaseUrl = releaseFileUrl(url, `docs/users/${source}.md`, image);
  const commit = __DOCS_METADATA__[source]?.commit;
  const resolved = commit ? releaseUrl.replace(`/v${catalogVersion}/`, `/${commit}/`) : releaseUrl;
  if (!image && resolved) {
    const parsed = new URL(resolved);
    const match = parsed.pathname.match(/\/docs\/users\/([^/]+)\.md$/);
    if (match && docs.some((doc) => doc.slug === match[1])) {
      return `${import.meta.env.BASE_URL}docs/${match[1]}/${parsed.hash}`;
    }
  }
  return resolved;
}
