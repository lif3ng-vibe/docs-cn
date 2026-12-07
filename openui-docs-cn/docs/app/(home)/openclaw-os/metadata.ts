import type { PageMetadataInput } from "@/lib/page-metadata";

export default {
  pathname: "/openclaw-os",
  title: "OpenClaw OS | OpenClaw 的默认工作区",
  description:
    "OpenClaw OS 是 OpenClaw 的默认工作区。为任意用例即时生成交互式应用与工件，并始终以实时数据保持更新。",
  openGraph: {
    title: "OpenClaw OS",
    description:
      "OpenClaw 的默认工作区。即时生成交互式应用与工件，并始终以实时数据保持更新。",
  },
} satisfies PageMetadataInput;
