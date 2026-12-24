---
title: "Brandfetch"
---


了解如何在 n8n 中使用 Brandfetch 节点。参考技术文档，把 Brandfetch 节点集成到你的工作流中。

用 Brandfetch 节点自动化 Brandfetch 中的工作，并把 Brandfetch 与其他应用集成。n8n 内置支持丰富的 Brandfetch 功能，包括获取 logo、颜色与品牌数据。

本页列出 Brandfetch 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Brandfetch 凭据](/integrations/builtin/credentials/brandfetch/)。
:::

## 操作 <a id="operations"></a>

* **Return Logos, Symbols and Icon**: Get all logo variants for a brand, including symbols and icons.
* **Return Accent and Brand Colors**: Get the accent and brand color palette for a brand.
* **Return All of a Brand's Data**: Get all available Brandfetch attributes, including name, description, logos, colors, company data and more.
* **Return Brand Context**: Get structured brand context for any company on the internet, including voice, mission, positioning, audience, competitors and more.

## 标识符类型

所有操作都要求你通过 **Type** 和 **Identifier** 来标识品牌。

从以下选项中选择一个 **Type**：

* **Domain**：公司的网站域名，例如 `n8n.io`。
* **Stock/ETF Ticker**：股票或 ETF 的代码，例如 `AAPL`。
* **Crypto Symbol**：加密货币代码，例如 `BTC`。
* **ISIN**：国际证券识别码（ISIN），例如 `US0378331005`。

在 **Identifier** 字段中输入对应的值。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Brandfetch 节点的集成模板](https://n8n.io/integrations/brandfetch)或[搜索全部模板](https://n8n.io/workflows/)
