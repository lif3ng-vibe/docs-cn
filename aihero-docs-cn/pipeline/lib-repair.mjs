// lib-repair.mjs — apply 级联后置修复表（确定性还原；来源：chrome/家具短键命中注入值与 flight
// 里的组件名/代码串——如 Search→搜索 咬 DeepSearch、Newsletter→通讯 咬 PersonalizedNewsletterSection）
// 每条都是「污染产物 → 原文」的精确映射；新增污染在扫描发现后在此登记
export const REPAIRS = [
  ['Deep搜索', 'DeepSearch'],
  ['Personalized通讯Section', 'PersonalizedNewsletterSection'],
  ['default主题', 'defaultTheme'],
  ['主题Provider', 'ThemeProvider'],
  ['学习ing', 'Learning'],
  ['技能CourseCta', 'SkillsCourseCta'],
  ['训练营IntentLink', 'CohortsIntentLink'],
  ['下一页SSRPlugin', 'NextSSRPlugin'],
  ['with页脚', 'withFooter'],
  ['max迭代', 'maxIterations'],
  ['的ize-', 'size-'],
  ["user的 and the project的 settings", "user's and the project's settings"],
  ['on智能体（Agent）StreamEvent', 'onAgentStreamEvent'],
  ['ActiveHeading提供商', 'ActiveHeadingProvider'],
  ['GuardedCoupon提供商', 'GuardedCouponProvider'],
  ['NavCta提供商', 'NavCtaProvider'],
  ['Sidebar提供商', 'SidebarProvider'],
  ['TRPCReact提供商', 'TRPCReactProvider'],
  ['提供商s', 'Providers'],
  ['Home Repo（主仓库） 模式', 'Home Repo 模式'],
];

export function repair(out) {
  for (const [bad, good] of REPAIRS) out = out.split(bad).join(good);
  return out;
}
