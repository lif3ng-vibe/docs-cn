# 安全类协作者

使用为安全工作配置的协作者（coworker）调查代码、依赖与基础设施。

这些专门协作者帮助你运行扫描器、结合上下文解读发现结果，并为审查准备好改动。它们是安全专业能力的补充；一次干净的扫描结果或智能体的结论，并不能保证系统就是安全的。

## 选择调查方式

在 **设置 → 协作者**（Settings → Coworkers）中，查看 **Security** 分组并启用你需要的专门协作者。然后新建一个对话，选择相关的仓库文件夹，并只授予所需的最小访问权限。

| 协作者 | 起点 | 典型结果 |
|---|---|---|
| Security Coworker | 应用源代码与密钥扫描结果 | 按优先级排序的代码发现，以及供审查的聚焦修复 |
| Dependency Audit Coworker | 依赖清单（manifest）与锁文件（lockfile） | 一份依赖风险评估与最小化的升级建议 |
| Cloud Posture Coworker | 基础设施即代码（Infrastructure-as-code，IaC），以及明确连接后的云端只读访问 | 有证据支撑的配置发现，以及拟议的 IaC 改动 |

以上是目前已有文档说明的专门角色。可用性取决于你的安装环境；本文不涵盖其他实验性的团队角色。

## 从发现结果入手，而不是自动修复

```text
Review this repository for application-security risks. Run suitable
scanners if available, then triage the findings against the code.
Explain the evidence and likely impact. Don't change files, push
branches or access a live cloud account yet.
```

对于依赖，要求给出能解决该安全公告（advisory）的最小升级，以及验证它所需的测试。对于云安全态势（cloud posture），先从本地 IaC 入手，仅在确实需要时才添加作用域明确、只读的云端访问。Cloud Posture 角色的指令是提出 IaC 层面的改动建议，而不是把这些改动应用到线上资源；你也可以用只读凭据来强化这条边界。

## 审查证据

一条有价值的发现会指明受影响的文件或资源、所用的扫描器或其他证据、它在这个项目中为何重要，以及还有哪些地方尚不确定。请让协作者区分已确认的问题、仍属假设的内容，以及属于有意接受的配置选择。

在采纳修复之前，先审查 diff 和项目的测试。不要仅仅为了让报告看起来干净就禁用某条扫描器规则。发布修复分支或 PR 是一个独立动作，不同于在本地准备好它们。

## 控制访问

使用[请求审批](approvals.md)模式、任务专属的文件夹，以及作用范围恰当的连接器（connector）或云端凭据。安装与运行扫描器可能需要在你的[沙盒](sandbox.md)中访问网络。

绝不要把真实生效的密钥（secret）粘贴到提示词或报告中。发现结果本身也可能暴露敏感的路径、代码或基础设施细节；在导出或分享它们之前，请先阅读[隐私与存储的数据](privacy.md)。
