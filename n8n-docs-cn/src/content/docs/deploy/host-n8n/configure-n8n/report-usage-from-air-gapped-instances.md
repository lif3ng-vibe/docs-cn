---
title: "从物理隔离实例上报用量"
description: "设置 n8n-airgap-monitoring，从物理隔离网络中的自托管 n8n 实例收集每日用量报告，然后与 n8n 分享该报告。"
---


设置 n8n-airgap-monitoring，从物理隔离网络中的自托管 n8n 实例收集每日用量报告，然后与 n8n 分享该报告。

要上报无法访问互联网的 n8n 实例的用量，你需要在网络内运行 n8n-airgap-monitoring 服务，让每个 n8n 实例都指向它，然后每月一次把生成的用量报告分享给 n8n。

:::note
**功能可用性**

物理隔离用量上报在以下方案中可用：

* **自托管**：Enterprise

n8n Cloud 不提供此功能。

物理隔离用量上报自 n8n 2.49.0 或 3.3.0 版本起可用。

物理隔离许可证的价格高于标准许可证。
:::

本页提供概览和 n8n 配置。GitHub 上的 [n8n-airgap-monitoring 用户指南](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/USER_GUIDE.md)涵盖服务部署、报告格式、故障排查和完整参考。

## 检查你是否需要物理隔离许可证

大多数自托管 n8n 实例并不需要物理隔离。使用标准许可证密钥时，自托管实例只在激活和续期许可证时联系 n8n 许可证服务器。续期时会发送：

| 字段                | 说明                                                                                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `consumerId`        | n8n 签发的许可证的一部分。                                                                                                                                                                                                |
| `renewalToken`      | n8n 在许可证中签发的续期密钥。                                                                                                                                                                                            |
| `tenantId`          | 许可证租户编号，默认为 `1`。                                                                                                                                                                                              |
| `deviceFingerprint` | 实例 ID：由实例加密密钥派生的 SHA-256 哈希，或你设置的 ID。该哈希是单向的，不包含任何硬件或用户数据。                                                                                                                      |
| `productIdentifier` | n8n 版本，例如 `n8n-2.46.0`。                                                                                                                                                                                             |
| 用量计数            | 仅数字：`activeWorkflows`、`totalWorkflows`、`enabledUsers`、`totalUsers`、`totalCredentials`、`productionExecutions`、`productionRootExecutions`、`manualExecutions`、`activeWorkflowTriggers` 和 `evaluations`。         |

许可证服务器不会收到任何工作流、执行数据、凭据或个人数据。

如果你的实例无法发送这些数据，或完全无法访问互联网，你需要物理隔离许可证，本页其余内容适用。否则，标准许可证密钥更易于运行。参阅[管理你的许可证](/deploy/host-n8n/configure-n8n/manage-your-license/)。

## 你的物理隔离用量数据如何到达 n8n

你的 n8n 实例把用量报告发送到你网络内的 n8n-airgap-monitoring 服务，然后由你这边的一台浏览器把每月用量发送给 n8n。

```mermaid
flowchart LR
    subgraph airgap["Your air-gapped environment"]
        n1["n8n instance"]
        n2["n8n instance"]
        n3["n8n instance"]
        mon["n8n-airgap-monitoring"]
        n1 -- "daily usage report" --> mon
        n2 -- "daily usage report" --> mon
        n3 -- "daily usage report" --> mon
    end

    user(["Someone on your team"])
    browser["Browser<br/>(/ path of n8n-airgap-monitoring)"]
    n8n["n8n"]

    user --- browser

    browser -- "get monthly usage data<br/>(using your read token)" --> mon
    browser -- "send monthly usage" --> n8n
```

图中画了三个 n8n 实例，但只有一个实例时部署方式相同。

物理隔离环境内的任何组件都不会向外部发起连接：

1. 每个 n8n 实例每天向监控服务发送一次用量报告。
2. 监控服务存储这些报告。它只响应请求，不发起任何出站请求。
3. 每月一次，由你的团队某人在一台既能访问监控服务又能访问 n8n 的浏览器中打开监控服务的提交页面。提交页面位于监控服务的根 URL，会要求输入你的读取令牌。
4. 浏览器从监控服务读取每个已结束月份的用量，并发送给 n8n。

提交页面列出每个月份及其状态：当前月份显示**进行中**，已结束但尚未提交的月份显示**待提交**，n8n 已接收的月份显示**已发送**。

<figure><img src="/img/NhZ2UucG5n-airgap-monitoring-submit-usage.png" alt="Submit usage to n8n page listing each month with its status" width="450"><figcaption></figcaption></figure>

这一流程需要一台既能访问监控服务又能访问 n8n 的浏览器。如果你的环境不允许，仍然可以使用物理隔离用量上报，可以与你的 n8n 联系人商议替代上报渠道的细节。

## 物理隔离用量上报的工作方式

物理隔离用量上报由三部分组成：

* **n8n-airgap-monitoring 服务**。由你在自己的网络中托管的小型服务。它以单个容器加一个卷的方式运行，存储收到的报告。
* **`instance-reporting` 模块**。n8n 中的可选模块。启用后，n8n 实例每天向监控服务发送一次用量报告。
* **用量报告**。一份 JSON 载荷，你可以用浏览器的互联网连接直接从你的 n8n-airgap-monitoring 实例分享给 n8n（n8n-airgap-monitoring 自身不发起任何出站网络请求）。它列出每个上报实例及其计费执行数。

除非你亲自把报告发送给 n8n，否则没有任何数据离开你的网络。报告包含执行计数、实例 ID、n8n 版本以及你选择的标签，不包含工作流、执行数据或凭据。

## 开始之前

你需要：

* n8n 2.49.0 或 3.3.0 及以上版本的 n8n 实例。每个实例都需要在 `N8N_LICENSE_CERT` 中设置企业版许可证证书。
* 每个实例都启用 `insights` 模块。该模块默认启用。
* 一个可以运行带持久卷的容器的地方，例如 Docker 或 Kubernetes。
* 从每个 n8n 实例到监控服务的私有网络路径。

## 设置物理隔离用量上报

1. **部署监控服务**。带持久卷运行 `ghcr.io/n8n-io/n8n-airgap-monitoring` 镜像，并设置两个必需的环境变量：

   * `N8N_MONITORING_READ_TOKEN`：你生成的机密字符串。每次打开提交页面都会要求输入它。
   * `N8N_MONITORING_REPORT_DESTINATION_URL`：提交页面把每月用量发送到的 URL。

   按用户指南中的[自托管 n8n-airgap-monitoring](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/USER_GUIDE.md#1-self-host-n8n-airgap-monitoring)操作，或在 Kubernetes 上使用 [Helm chart](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/charts/airgap-monitoring/README.md)。

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>你的 n8n 联系人会向你提供 <code>N8N_MONITORING_REPORT_DESTINATION_URL</code> 的值。</p></div>
2. **在每个 n8n 实例上启用上报**。设置[在每个 n8n 实例上启用上报](#在每个-n8n-实例上启用上报)中列出的环境变量。
3. **每月一次与 n8n 分享用量报告**。你的 n8n-airgap-monitoring 服务提供一个网页，可以从有互联网接入的计算机把收集到的数据提交给 n8n。参见[你的物理隔离用量数据如何到达 n8n](#你的物理隔离用量数据如何到达-n8n)。

## 不要把监控服务暴露在公共互联网上

:::danger
必须只允许你自己的 n8n 实例访问监控服务的写入端点。绝不要把它暴露在公共互联网上。
:::

监控服务接受来自任何持有许可证的 n8n 实例的报告，因此它无法把你的实例与别人的实例区分开。请在网络层面限制访问，例如使用私有网络或防火墙规则。如果做不到，可以改为[用写入令牌对实例进行身份验证](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/USER_GUIDE.md#alternative-authenticate-instances-with-a-write-token)。各选项详见用户指南中的[网络暴露](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/USER_GUIDE.md#network-exposure)。

## 在每个 n8n 实例上启用上报

:::caution
必须在你运行的每个 n8n 实例上启用上报。没有这些设置的实例不会上报，n8n 也看不到它的用量。
:::

在每个 n8n 实例上设置这些环境变量并重启实例：

```bash
N8N_ENABLED_MODULES=instance-reporting
N8N_INSTANCE_REPORTING_BASE_URL=https://<monitoring-service-host>
N8N_INSTANCE_REPORTING_LABEL=<optional-label>
```

* `N8N_INSTANCE_REPORTING_BASE_URL` 只填监控服务的源（origin），不带路径。
* `N8N_INSTANCE_REPORTING_LABEL` 是可选名称，帮助你在报告中区分实例。
* 如果 `N8N_ENABLED_MODULES` 已经列出了其他模块，请把 `instance-reporting` 追加到这个逗号分隔列表中，而不是替换它。
* 在多个 main 实例的[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，每个 main 实例都要设置这些变量。

之后每个实例每天上报一次。要确认每个实例都在上报，请参阅用户指南中的[监控 n8n-airgap-monitoring 的健康状况](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/USER_GUIDE.md#monitoring-the-health-of-n8n-airgap-monitoring)。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [管理你的许可证](/deploy/host-n8n/configure-n8n/manage-your-license/)
* [n8n-airgap-monitoring 用户指南](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/USER_GUIDE.md)
* [n8n-airgap-monitoring Helm chart](https://github.com/n8n-io/n8n-airgap-monitoring/blob/main/docs/charts/airgap-monitoring/README.md)
* [GitHub 上的 n8n-airgap-monitoring](https://github.com/n8n-io/n8n-airgap-monitoring)

