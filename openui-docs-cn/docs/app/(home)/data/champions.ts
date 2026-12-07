/**
 * OpenUI Champions: community members who help shape OpenUI through code,
 * feedback, and content. Shown on /champions. Headshots live in
 * /public/champions as square webp images.
 */

export interface ChampionLink {
  label: "GitHub" | "X" | "LinkedIn" | "Website";
  href: string;
}

export interface Champion {
  name: string;
  /** GitHub handle, shown under the name. */
  handle: string;
  photo: string;
  location?: string;
  /** One short line on what they did in OpenUI. */
  bio: string;
  links: ChampionLink[];
}

export const CHAMPIONS: Champion[] = [
  {
    name: "Shinobu Hayashi",
    handle: "Shinyaigeek",
    photo: "/docs-cn/openui/champions/shinyaigeek.webp",
    bio: "加固了 monorepo 工具链，并修复了 react-ui 中的流式问题。",
    links: [
      { label: "GitHub", href: "https://github.com/Shinyaigeek" },
      { label: "X", href: "https://x.com/Shinyaigeek" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/shinyaigeek/" },
    ],
  },
  {
    name: "Sayandip Roy",
    handle: "shogun444",
    photo: "/docs-cn/openui/champions/shogun444.webp",
    bio: "为 Vue 绑定带来了 tool provider 与 markdown 支持。",
    links: [{ label: "GitHub", href: "https://github.com/shogun444" }],
  },
];
