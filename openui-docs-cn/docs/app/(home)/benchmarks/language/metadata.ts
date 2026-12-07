import { MODEL_BOARD_SIZE } from "@/lib/benchmark-data";
import type { PageMetadataInput } from "@/lib/page-metadata";

export default {
  pathname: "/benchmarks/language",
  title: "OpenUI 语言与模型基准",
  description: `对比 ${MODEL_BOARD_SIZE} 个模型生成 OpenUI 时的结构有效性与实测成本，提供精确的服务端渲染数据与机器可读下载。`,
  openGraph: {
    title: "语言与模型基准",
    description: `${MODEL_BOARD_SIZE} 个模型生成 OpenUI 时的结构有效性与成本对比。`,
  },
} satisfies PageMetadataInput;
