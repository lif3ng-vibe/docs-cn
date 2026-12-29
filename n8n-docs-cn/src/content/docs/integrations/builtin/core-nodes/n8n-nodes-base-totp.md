---
title: "TOTP"
---


本文介绍 n8n（一个工作流自动化平台）中的 TOTP 节点，包含使用指引和示例链接。

TOTP 节点用于生成 TOTP（基于时间的一次性密码）。

:::note
**凭据**

身份验证的设置指引参见 [TOTP 凭据](/integrations/builtin/credentials/totp/)。
:::

## 节点参数 <a id="node-parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

使用以下参数配置此节点。

### Credential to connect with <a id="credential-to-connect-with"></a>

为节点选择或创建一个 [TOTP 凭据](/integrations/builtin/credentials/totp/)。

### Operation <a id="operation"></a>

**Generate Secret** 是目前唯一支持的操作。

## 节点选项 <a id="node-options"></a>

用以下 **Options** 进一步配置节点。

### Algorithm <a id="algorithm"></a>

选择要使用的 HMAC 哈希算法。默认为 SHA1。

### Digits <a id="digits"></a>

输入生成代码的位数。默认为 `6`。

### Period <a id="period"></a>

输入 TOTP 的有效秒数。默认为 `30`。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 TOTP 节点的集成模板](https://n8n.io/integrations/totp)或[搜索全部模板](https://n8n.io/workflows/)
