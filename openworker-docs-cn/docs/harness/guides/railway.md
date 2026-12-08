# 在 Railway 上部署你的应用

把前端与 API 托管在一起，让 harness 运行在你的 Node 服务器旁。

```text
Browser → Railway HTTPS → Node server (pages + API)
                              │
                              ├─ managed Rust harness → model provider
                              └─ persistent volume → sessions + app records
```

从一个服务、一个副本起步。这属于应用托管：对于由应用提供输入的文档助手来说，无需单独的 OpenWorker 服务集群，也无需安装 OpenShell。

## 使用技能构建

安装 [builder 技能](../../../skills/README.md)，然后提出如下请求：

```text
Use openworker-harness-builder to deploy this web app on Railway. Serve the UI
and API from one Node service. Keep model keys in runtime secrets, persist
sessions on a volume, require authentication for agent endpoints, and test
streaming and recovery before deployment.
```

该技能包含详细的 Railway 配方与 Docker 资产。它会适配你现有的应用，而不要求检出 OpenWorker 仓库。

## 准备你的服务器

- 监听 `0.0.0.0` 与 `process.env.PORT`。
- 将 SDK 安装为生产依赖，并启用可选的运行时软件包。
- 把 API 密钥放在 Railway 运行时变量中；绝不放入前端代码或镜像。
- 把挂载卷上的一个绝对目录传给 `Harness.start({ stateDir })`。
- 同时持久化你自己的用户/文档到会话的映射，以及 harness 状态。
- 对智能体端点做身份验证，并对每次会话查询做授权。
- 在终止时关闭 harness，并显式处理流取消。

使用 glibc Linux 镜像，例如 Debian Node，并包含 CA 证书与原生运行时所需的 OpenSSL 依赖。在该镜像内安装运行时；不要把你笔记本电脑上的可执行文件复制进 Linux 部署。

## 部署 PDF Notes

在示例目录中，先在本地验证应用：

```sh
npm run setup
npm test
npm run web
```

从你的应用仓库创建一个 Railway 服务。对于 monorepo 示例，将其根目录设置为 `harness/examples/quickstart`，并使用自带的 Dockerfile。进行如下配置：

| 设置 | 取值 |
| --- | --- |
| 模型凭据 | `OPENAI_API_KEY`，以密钥（secret）形式提供 |
| 模型 | `OPENWORKER_MODEL`，一个支持 PDF 的可用 Responses 模型 |
| 演示访问 | `APP_ACCESS_TOKEN`，一个私有的随机值 |
| 卷挂载 | `/state` |
| 会话目录 | `OPENWORKER_STATE_DIR=/state` |
| 网络 | Railway 会提供 `PORT`；容器监听所有网络接口 |

确保挂载的 `/state` 对镜像中的 `node` 用户（UID 1000）可写。采用你的平台官方认可的卷属主设置方式，并检查启动日志；[技能配方](../../../skills/openworker-harness-builder/references/railway.md)讨论了 Railway 特有的卷权限问题。

生成一个 Railway 域名，并通过 HTTPS 打开 UI。在其设置中输入应用访问令牌。这个演示令牌仅适用于单用户实例；多用户产品需要独立的登录与属主校验。

PDF Notes 演示把文档句柄保存在内存中，因此重启后需要重新上传。它已接受的会话数据会持久化在卷上。要提供无缝的重新打开体验，请持久化应用的句柄/会话映射并恢复该会话。

## 验证你的部署

上传一个小型 PDF，在完成前观察流式输出，追问一个后续问题并测试取消。确认未经授权的请求会被拒绝。对于需要恢复对话的产品，替换部署后确认同一个已保存的会话引用可以从持久化存储中重新打开。

单服务的 Railway 配方已使用较早发布的 SDK 实测通过。上线前请对当前确切版本的软件包和你的应用进行测试；该验证并不能证明多副本或零停机行为。参见[完整部署配方](../../../skills/openworker-harness-builder/references/railway.md)。
