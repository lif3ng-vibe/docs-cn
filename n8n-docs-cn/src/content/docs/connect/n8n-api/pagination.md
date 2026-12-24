---
title: "分页"
description: "n8n 公共 REST API 中的分页。"
---


n8n 公共 REST API 中的分页。

默认页面大小为 100 条结果。你可以修改页面大小上限，允许的最大值为 250。

当响应包含多于一页的内容时，会附带一个游标（cursor），你可以用它请求后续页面。

例如，假设你想获取所有已激活的工作流，每次获取 150 条。

获取第一页：

```shell
# For a self-hosted n8n instance <a id="for-a-self-hosted-n8n-instance"></a>
curl -X 'GET' \
  '<N8N_HOST>:<N8N_PORT>/<N8N_PATH>/api/v<version-number>/workflows?active=true&limit=150' \
  -H 'accept: application/json' \
  -H 'X-N8N-API-KEY: <your-api-key>'

# For n8n Cloud <a id="for-n8n-cloud"></a>
curl -X 'GET' \
  '<your-cloud-instance>/api/v<version-number>/workflows?active=true&limit=150' \
  -H 'accept: application/json' \
  -H 'X-N8N-API-KEY: <your-api-key>'
```

响应为 JSON 格式，并包含一个 `nextCursor` 值。下面是一个示例响应。

```js
{
  "data": [
    // The response contains an object for each workflow
    {
      // Workflow data
    }
  ],
  "nextCursor": "MTIzZTQ1NjctZTg5Yi0xMmQzLWE0NTYtNDI2NjE0MTc0MDA"
}
```

然后请求下一页：

```bash
# For a self-hosted n8n instance <a id="for-a-self-hosted-n8n-instance"></a>
curl -X 'GET' \
  '<N8N_HOST>:<N8N_PORT>/<N8N_PATH>/api/v<version-number>/workflows?active=true&limit=150&cursor=MTIzZTQ1NjctZTg5Yi0xMmQzLWE0NTYtNDI2NjE0MTc0MDA' \
  -H 'accept: application/json'

# For n8n Cloud <a id="for-n8n-cloud"></a>
curl -X 'GET' \
  '<your-cloud-instance>/api/v<version-number>/workflows?active=true&limit=150&cursor=MTIzZTQ1NjctZTg5Yi0xMmQzLWE0NTYtNDI2NjE0MTc0MDA' \
  -H 'accept: application/json'
```

## 相关资源

* [n8n API](/connect/n8n-api/)
* [身份验证](/connect/n8n-api/authentication/)
* [幂等性](/connect/n8n-api/idempotency/)
* [速率限制](/connect/n8n-api/rate-limits/)
* [执行限制与用量](/connect/n8n-api/execution-limits/)
* [使用 API 演练场](/connect/n8n-api/use-an-api-playground/)
* [端点参考](/connect/n8n-api/api-reference/)
