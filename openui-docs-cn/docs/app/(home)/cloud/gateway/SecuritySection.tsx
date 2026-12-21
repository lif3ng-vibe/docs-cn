import { ExternalTextLink } from "../../components/ExternalTextLink/ExternalTextLink";
import type { GridFeature } from "../../sections/FeatureGridSection/FeatureGridSection";
import { EnterpriseSection } from "../EnterpriseSection";
import styles from "./sections.module.css";

export function SecuritySection() {
  const features: GridFeature[] = [
    {
      icon: "shield",
      title: "零数据保留",
      description: "Chat Completions 请求默认零数据保留。",
    },
    {
      icon: "database",
      title: "数据归你所有",
      description: "你的 Gateway 数据保持私密，绝不会被用于训练模型。",
    },
    {
      icon: "shield",
      title: "合规",
      description: (
        <>
          在
          <ExternalTextLink href="https://trust.thesys.dev/?utm_source=openui&utm_medium=referral&utm_campaign=openui_to_thesys">
            信任中心
          </ExternalTextLink>
          查阅 GDPR、SOC 2 与 ISO 27001 的证明材料
          {"。"}
        </>
      ),
    },
    {
      icon: "cloud",
      title: "供应商回退",
      description: "某家供应商故障时，Gateway 会切换供应商，并保持同一模型。",
    },
    {
      icon: "pulse",
      title: "实时服务状态",
      description: (
        <>
          在我们的
          <ExternalTextLink href="https://status.thesys.dev/">服务状态页</ExternalTextLink>
          查看当前与历史的正常运行时间
          {"。"}
        </>
      ),
    },
    {
      icon: "devices",
      title: "私有化部署",
      description: "在你的 VPC 中部署，或在自己的环境中自行托管。",
    },
  ];

  return (
    <EnterpriseSection
      title="为满足企业级要求而打造"
      titleId="gateway-security"
      features={features}
      className={styles.enterpriseSection}
    />
  );
}
