---
title: "vars"
description: "访问所在环境的自定义变量。"
---


访问所在环境的自定义变量。

:::note
**功能可用性**

`vars` 在以下版本可用：

* **n8n Cloud**：Pro、企业版
* **自托管**：Business、企业版

创建变量需要你能访问 n8n 实例的 owner（所有者）账号。
:::

`vars` 包含当前环境下全部的[变量](/build/code-in-n8n/define-custom-variables/)。它是只读的：你可以通过 `vars` 访问变量，但必须在 UI 中设置它们。

**JavaScript**


```js
// Access a variable
$vars.<variable-name>
```


**Python**


```python
# Access a variable
_vars.<variable-name>
```


:::note
**`vars` 与 `env`**

`vars` 用于访问用户创建的变量，它是[环境（Environments）](/administer/use-source-control-and-environments/)功能的一部分。`env` 则用于访问你的 n8n 实例的[配置类环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。
:::

## 相关资源

* [内置方法与变量示例](/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/)
