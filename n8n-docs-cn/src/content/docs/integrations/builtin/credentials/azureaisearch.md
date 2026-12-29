---
title: "Azure AI Search 凭据"
---


Azure AI Search 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Azure AI Search 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Azure AI Search Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreazureaisearch/)

## 前置条件 <a id="prerequisites"></a>

* 一个 [Azure 订阅](https://azure.microsoft.com)
* 一个在 [Azure Portal](https://portal.azure.com/) 中创建的 Azure AI Search 服务

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

此节点使用 API key 身份验证。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Azure AI Search 文档](https://learn.microsoft.com/azure/search/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* **Endpoint**：你的 Azure AI Search 服务 URL（格式：`https://your-service.search.windows.net`）
* **API Key**：Admin key（读写）或 query key（只读）

获取这些值的步骤：

1. 在 [Azure Portal](https://portal.azure.com/) 中转到你的 Azure AI Search 服务
2. 从 **Overview** 部分复制 **URL**
3. 前往 **Settings** > **Keys** 并复制：
   * **Admin key**：获得完整读写权限；或
   * **Query key**：仅用于只读查询
4. 将这些值填入 n8n

:::note
**API key 权限**

Admin key 提供包括创建和删除索引在内的完整访问权限。Query key 提供只读访问。根据你的工作流需求选择。
:::

## 故障排查 <a id="troubleshooting"></a>

### 身份验证错误 <a id="authentication-errors"></a>

**API key 身份验证失败**：

* 确认 API key 正确，且未在 Azure Portal 中重新生成
* 确认写操作（插入/更新）使用的是 Admin key
* 检查 key 是否已过期或被轮换

### 连接问题 <a id="connection-issues"></a>

* 检查 endpoint URL 格式：`https://your-service.search.windows.net`
* 确认你的 Azure AI Search 服务正在运行
* 检查网络安全规则和防火墙设置是否允许来自 n8n 实例的访问
