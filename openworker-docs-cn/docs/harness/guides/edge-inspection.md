# 面向边缘环境的巡检应用

InspectionBuddy 是一个使用 OpenWorker Harness SDK 构建的完整示例。质检员（inspector）上传零件照片，查看可见的检查发现与建议检查项，提出后续问题，并记录人工判定。六张合成零件照片提供了上手起点。

工厂可以在巡检工位保留轻量界面，由站点本地的服务器运行智能体会话并存储巡检记录。操作员关闭浏览器后可以重新打开自己的工作；UI 既不持有智能体进程，也不持有提供商凭据。

```text
Inspection workstation               Site-local edge server
┌───────────────────┐               ┌───────────────────────────────┐
│ Browser + UI proxy├── HTTPS ──────►│ InspectionBuddy application   │
└───────────────────┘               │  ├─ photos + human decisions  │
                                    │  └─ Harness.connect()         │
                                    │        ▼                      │
                                    │ OpenWorker service + workers  │
                                    │  ├─ PostgreSQL sessions/traces│
                                    │  └─ OpenShell tool sandbox    │
                                    └──────────────┬────────────────┘
                                                   │ HTTPS
                                                   ▼
                                          Vision model provider
```

本示例使用云端视觉模型。照片与上下文会离开厂区送往推理；托管在边缘的编排并不意味着离线推理。模型密钥保存在受信任的 harness worker 上。用户认证与巡检授权由你的应用自己负责。

## 无需 Kubernetes 即可试用

同一个应用也可以在你的电脑上使用一个托管的 harness 进程：

```sh
cd harness/examples/expertbuddy
npm ci
cp .env.example .env
# 编辑 .env：填入 OPENAI_API_KEY 以及一个支持视觉能力的 OW_MODEL。
npm start
```

打开 [localhost:4336](http://127.0.0.1:4336)。本地模式使用无工具的智能体、不可变的图片/参考资料附件、SQLite 会话与追踪，以及一个本地的照片/记录目录。它会调用真实模型，不需要 Docker、OpenShell 或 Kubernetes 集群。

[示例 README](../../../harness/examples/expertbuddy/README.md) 涵盖了工作流、配置、源码结构映射与测试。目录保留了原始名称 `expertbuddy`；示例应用以 InspectionBuddy 作为品牌名。

## 将智能体迁移到服务

使用[边缘部署手册](../../../harness/examples/expertbuddy/deploy/README.md)注册智能体与 RuntimeProfile，签发属于你自己的操作员凭据，并让应用通过 HTTPS 连接到你的服务。其中包含一个 Kubernetes 应用清单；安装 OpenWorker 服务是另一个独立的运维步骤。

[本地 Docker 服务](../../../deploy/service/README.md) 在 Compose 中运行各个服务角色与 PostgreSQL，但仍需要一个由 Kubernetes 支撑、可达的 OpenShell 网关。要做完全不依赖集群的应用测试，请使用上文的本地托管模式。要做服务与 OpenShell 的资格验证，请使用[私有 Kubernetes](private-kubernetes.md)。

## 值得关注的要点

- 基于照片的检查发现与图像标注，区别于质检员的最终判定。
- 跨后续轮次的流式智能体活动，以及上报的输入/输出 token。
- 保存下来的照片、报告与判定在应用重启后依然保留。
- 显式的会话恢复，而不是对不确定请求的自动重放。

示例的应用存储只有一个写入者；请保持单个副本并保留其数据卷。进入生产环境时，再增加共享存储、组织身份与按用户的授权。合成图片与演示用的检查指南并非制造验收标准。想了解这一工作流背后的 SDK 能力，请继续阅读[附件](attachments.md)与[可观测性](observability.md)。
