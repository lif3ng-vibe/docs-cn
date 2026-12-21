"use client";

import { useRef } from "react";
import {
  StepsAccordion,
  type StepsAccordionItem,
} from "../components/StepsAccordion/StepsAccordion";
function createVideoIllustration(src: string) {
  return function VideoIllustration() {
    const videoRef = useRef<HTMLVideoElement>(null);

    const handleLoadedMetadata = () => {
      const video = videoRef.current;
      if (!video) return;
      const parent = video.parentElement;
      if (!parent) return;
      const ratio = video.videoWidth / video.videoHeight;
      if (Number.isFinite(ratio) && ratio > 0) {
        parent.style.aspectRatio = String(ratio);
        parent.style.height = "auto";
        // On mobile the scale wrapper sits inside a fixed-aspect frame; match the
        // frame to the video's ratio so it hugs the video with no empty space.
        if (parent.className.includes("mobileIllustrationScale")) {
          const frame = parent.parentElement;
          if (frame) frame.style.aspectRatio = String(ratio);
        }
      }
    };

    return (
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        onLoadedMetadata={handleLoadedMetadata}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          borderRadius: "inherit",
          display: "block",
        }}
      />
    );
  };
}

const AGENT_STEPS: StepsAccordionItem[] = [
  {
    number: 1,
    title: "数据分析",
    description:
      "帮用户从原始数据直达仪表盘、洞察与可用于决策的报告。",
    details: [],
    Illustration: createVideoIllustration("/docs-cn/openui/agent-interface/hostpog.mp4"),
  },
  {
    number: 2,
    title: "CRM / 销售",
    description: "帮团队把客户背景转化为 QBR、跟进事项与营收行动。",
    details: [],
    Illustration: createVideoIllustration("/docs-cn/openui/agent-interface/Play.mp4"),
  },
  {
    number: 3,
    title: "客户支持",
    description:
      "用引导式回答、操作与工作流，帮支持团队更快解决问题。",
    details: [],
    Illustration: createVideoIllustration("/docs-cn/openui/agent-interface/tendesk.mp4"),
  },
  {
    number: 4,
    title: "开发者工具",
    description: "帮开发者从日志与报错直达解释、修复与工作流。",
    details: [],
    Illustration: createVideoIllustration("/docs-cn/openui/agent-interface/Fixpanel.mp4"),
  },
  {
    number: 5,
    title: "项目管理",
    description: "帮团队把零散工作整理成计划、摘要、阻塞点与下一步。",
    details: [],
    Illustration: createVideoIllustration("/docs-cn/openui/agent-interface/Linea.mp4"),
  },
];

export function AgentSteps({
  autoAdvance = false,
  variant,
}: { autoAdvance?: boolean; variant?: "useCases" } = {}) {
  return <StepsAccordion steps={AGENT_STEPS} autoAdvance={autoAdvance} variant={variant} />;
}
