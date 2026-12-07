/* The site origin. Kept apart from lib/source so pages that only need the URL
   do not import the docs content index, which pulls every MDX page's client
   components into their bundle. */
// 中文镜像：规范地址由 NEXT_PUBLIC_SITE_URL 注入（构建时内联），缺省回退上游官网。
export const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://www.openui.com";
