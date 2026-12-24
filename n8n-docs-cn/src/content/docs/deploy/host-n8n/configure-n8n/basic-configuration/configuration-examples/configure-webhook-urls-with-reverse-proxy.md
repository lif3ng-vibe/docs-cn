---
title: "通过反向代理配置 Webhook URL"
description: "自定义 n8n Webhook URL，兼容反向代理部署。"
---


自定义 n8n Webhook URL，兼容反向代理部署。

n8n 通过组合 `N8N_PROTOCOL`、`N8N_HOST` 和 `N8N_PORT` 生成 Webhook URL。如果 n8n 运行在反向代理后面，这就不行了：n8n 内部运行在 5678 端口，而反向代理把对外暴露的端口变成 443。

在反向代理后面运行 n8n 时，必须做好以下几点：

* 用 `N8N_WEBHOOK_URL` 环境变量手动设置 Webhook URL，这样 n8n 才能在编辑器 UI 中正确显示它，并向外部服务注册正确的 Webhook URL。（`N8N_WEBHOOK_URL` 取代了自 n8n 2.35.0 起弃用的 `WEBHOOK_URL`；如果仍在使用 `WEBHOOK_URL`，n8n 会记录一条弃用警告。）
* 将 `N8N_PROXY_HOPS` 环境变量设为 `1`。
* 在请求路径上的最后一层代理上，设置以下请求头以传递初始请求的信息：
  * [`X-Forwarded-For`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For)
  * [`X-Forwarded-Host`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-Host)
  * [`X-Forwarded-Proto`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-Proto)

```bash
export N8N_WEBHOOK_URL=https://n8n.example.com/
export N8N_PROXY_HOPS=1
```

关于该变量的更多信息，请参阅[环境变量参考](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/)。

如果你还把 n8n 的[实例级 MCP 服务器](/connect/connect-to-n8n-mcp-server/)也放在同一个反向代理后面，请确保代理同样转发 [MCP 请求头](/connect/connect-to-n8n-mcp-server/#mcp-request-headers)。

## 在认证代理后从独立主机名提供表单

:::note
**功能可用性**

`N8N_INSECURE_DISABLE_FORM_HTML_SANDBOX` 从 n8n 2.15.0 起可用。
:::

某些认证代理（例如 Google Identity-Aware Proxy）依赖会话 cookie。要把 n8n 表单放到这类代理后面，需要用独立的主机名提供 Webhook 和表单，然后将 [`N8N_INSECURE_DISABLE_FORM_HTML_SANDBOX`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/) 设为 `true`，并确保满足[何时可以安全地禁用表单沙箱](#何时可以安全地禁用表单沙箱)中的条件。

该设置作用于 n8n 以表单形式提供的所有页面：

* [n8n Form Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/) 和 [n8n Form](/integrations/builtin/core-nodes/n8n-nodes-base-form/) 节点的页面，包括表单完成页
* [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/#on-form-submitted) 节点在恢复时采用 **On Form Submitted**（表单提交后继续）方式的表单
* Slack、Microsoft Teams 等应用节点 **Send and Wait for Response** 操作生成的审批表单

### 为什么在认证代理后表单提交会失败

n8n 提供表单页面时，会在 Content Security Policy（CSP）响应头中带上 `sandbox` 指令。沙箱让页面获得一个不透明的源（opaque origin），于是浏览器提交表单时 `Origin` 为 `null` 且不带 cookie。代理收不到自己的会话 cookie，便会拒绝请求。表单能正常加载，但提交时会显示 **Problem submitting response**，也不会启动任何执行。

把 `N8N_INSECURE_DISABLE_FORM_HTML_SANDBOX` 设为 `true` 会从表单页面移除 `sandbox` 指令。表单页面保留真实源，浏览器提交时会带上代理的会话 cookie。

### 何时可以安全地禁用表单沙箱

:::danger
**表单沙箱保护的是打开你表单的人**

表单页面可能展示来自工作流的 HTML，例如 **Custom HTML** 表单元素和完成页的内容。沙箱会阻止这些 HTML 使用表单打开者的 n8n 会话。没有沙箱时，如果表单与编辑器共用主机名，页面上的脚本就能以该用户的身份向 n8n 发送请求。
:::

只有以下三个条件同时成立时，才应把 `N8N_INSECURE_DISABLE_FORM_HTML_SANDBOX` 设为 `true`：

* `N8N_WEBHOOK_URL` 与 `N8N_EDITOR_BASE_URL` 使用不同的主机名，例如 `hooks.example.com` 和 `n8n.example.com`。同一主机名换端口是不够的，因为浏览器会跨端口共享 cookie。
* Webhook 主机名只提供 Webhook 和表单路径。请配置代理，确保编辑器和 n8n 的内部 REST API（`/rest`）在该主机名上不可访问。用户不通过 Webhook 主机名登录 n8n。
* n8n 以 `NODE_ENV=production` 运行。官方 n8n Docker 镜像已替你设置好；用 npm 安装 n8n 时则需要自己设置。缺少它时，n8n 会以开发模式运行并接受来自任意网站的跨源请求。

默认情况下，n8n 在以下路径提供 Webhook 和表单。如果你曾用[端点环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/)改过它们，请换成你自己的值：

* 表单：`/form/`、`/form-test/`、`/form-waiting/`，由 `N8N_ENDPOINT_FORM`、`N8N_ENDPOINT_FORM_TEST` 和 `N8N_ENDPOINT_FORM_WAIT` 设置
* Webhook：`/webhook/`、`/webhook-test/`、`/webhook-waiting/`，由 `N8N_ENDPOINT_WEBHOOK`、`N8N_ENDPOINT_WEBHOOK_TEST` 和 `N8N_ENDPOINT_WEBHOOK_WAIT` 设置

这样配置后，浏览器不会向 Webhook 主机名发送 n8n 会话 cookie，表单页面上的脚本也无法以编辑器主机名上的 n8n 为目标发送经过认证的请求。

### 在独立主机名上提供表单的示例配置

本示例把编辑器放在 `n8n.example.com`，把 Webhook 和表单放在 `hooks.example.com`：

```bash
# The editor stays on the main hostname
export N8N_EDITOR_BASE_URL=https://n8n.example.com/
# Webhooks and forms use their own hostname, behind the authentication proxy
export N8N_WEBHOOK_URL=https://hooks.example.com/
export N8N_PROXY_HOPS=1
# Required: without it, n8n runs in development mode
export NODE_ENV=production
export N8N_INSECURE_DISABLE_FORM_HTML_SANDBOX=true
```

`N8N_WEBHOOK_URL` 从 n8n 2.30.0 起可用。更早的版本请改用 `WEBHOOK_URL`。

### 在认证代理后从编辑器测试表单

从 n8n 2.47.0 起，编辑器可以在认证代理后面的 Webhook 主机名上打开测试表单。当你在包含 **n8n Form Trigger** 节点的工作流上选择 **Execute workflow** 或 **Execute step** 时，编辑器会在新窗口中打开测试表单。如果你还没有登录代理，会先看到代理的登录页；登录之后表单才会加载。

更早的版本在这种配置下不会打开测试表单。要测试表单，请打开 **n8n Form Trigger** 节点，复制它的 **Test URL**，并在新的浏览器标签页中打开。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
