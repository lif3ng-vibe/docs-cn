---
title: 各开发阶段功能的支持说明
sidebar_label: 开发阶段与支持
description: 了解 Experimental、Beta 与 Generally Available 对 LiteLLM 产品和功能意味着什么，包括生产使用与支持。
---

# 各开发阶段功能的支持说明

{/* keep-version-note */}

开发阶段告诉你某个 LiteLLM 产品或功能对生产环境的就绪程度，以及支持与后续版本可以有什么期待。阶段标签不会改变你的[支持协议](./enterprise/support.md)条款。

## Experimental（实验阶段）

我们发布实验是为了验证想法、弄清什么可行。行为、接口与可用性都可能在不另行通知的情况下变化，我们也可能在未正式发布的情况下终止一项实验。请在测试环境中试用实验功能，不要在生产中依赖它们。

## Beta（公测阶段）

我们与早期用户一起构建 Beta 产品和功能。你可以直接与 LiteLLM 团队协作，告诉我们哪些好用、缺了什么，并参与塑造我们接下来的方向。

Beta 可能引入破坏性变更；如果采纳度不够，Beta 产品或功能可能被废弃或移除。在把某个 Beta 作为关键生产负载的唯一路径之前，请先与我们沟通，并保留回退方案。如果我们决定移除某个 Beta 产品或功能，会提前通知受影响的用户，并协助他们迁移。

如果某个 Beta 功能转为进入 LiteLLM 企业版，请参阅[迁移政策](./migration_policy.md)。

## Generally Available（正式发布）

Generally Available（GA）产品和功能已可用于生产环境。支持与任何服务级别协议遵循你的支持条款。对于 LiteLLM 代理（Proxy），请参阅 [API 稳定性政策](./api_stability_policy.md)与[发布周期](./proxy/release_cycle.md)了解我们如何处理兼容性与破坏性变更。

## 当前的 Beta 产品

[Moyai](./self_hosted_coding_agents/moyai.md) 与 [LiteLLM Lens](./proxy/lens/index.md) 目前处于 Beta 阶段。
