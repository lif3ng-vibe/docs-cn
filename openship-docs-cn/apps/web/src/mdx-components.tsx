import defaultMdxComponents from "fumadocs-ui/mdx";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import type { ComponentProps } from "react";
import type { MDXComponents } from "mdx/types";
import { InstallTabs } from "@/components/install-tabs";
import { DocsScreenshot } from "@/components/docs/screenshot";
import { DocsDetails } from "@/components/docs/details";
import { Step, Steps } from "fumadocs-ui/components/steps";

// Native Fumadocs MDX components (Cards, Callouts, code blocks with copy, etc.),
// plus our own components usable in .mdx without an explicit import. Tabs/Tab are
// registered globally (they aren't in defaultMdxComponents) so docs pages can use
// <Tabs>/<Tab> without an import line.
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    // Keep heading anchors in every panel so the TOC can open the tab for a shared hash
    // (upstream parity; static export otherwise omits inactive panels' ids).
    Tab: (props: ComponentProps<typeof Tab>) => <Tab forceMount {...props} />,
    Tabs,
    InstallTabs,
    DocsScreenshot,
    Details: DocsDetails,
    Step,
    Steps,
    ...components,
  };
}
