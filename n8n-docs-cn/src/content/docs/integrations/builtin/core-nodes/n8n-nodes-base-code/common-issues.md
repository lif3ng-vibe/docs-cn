---
title: "常见问题"
---


本文汇总 n8n（一个工作流自动化平台）中 Code 节点的常见问题与疑问，包含问题描述和建议的解决方法。

以下是 [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)的常见错误与问题，以及解决或排查步骤。

## 代码没有正确返回条目 <a id="code-doesnt-return-items-properly"></a>

当 Code 节点中的代码没有按预期格式返回数据时，会出现此错误。

在 n8n 中，节点之间传递的所有数据都是一个对象数组。每个对象里再用 `json` 键包裹另一个对象：

```javascript
[
  {
    "json": {
	  // your data goes here
	}
  }
]
```

排查此错误时，检查以下两点：

* 阅读[数据结构](/build/work-with-data/understand-n8ns-data-structure/)文档，理解 Code 节点接收到的数据以及从节点输出数据的要求。
* 通过[条目链接](/build/work-with-data/reference-data/link-data-items/)了解数据条目的工作方式，以及如何连接前序节点的数据条目。

## 'json' 属性不是对象 <a id="a-json-property-isnt-an-object"></a>

当 Code 节点返回的数据中 `json` 键没有指向对象时，会出现此错误。

如果把 `json` 设成了其他数据结构（比如数组），就可能发生这种情况：

```javascript
[
  {
    "json": [
	  // Setting `json` to an array like this will produce an error
	]
  }
]
```

解决方法是确保返回数据中的 `json` 键指向一个对象：

```javascript
[
  {
    "json": {
	  // Setting `json` to an object as expected
	}
  }
]
```

## 代码没有返回对象 <a id="code-doesnt-return-an-object"></a>

当 Code 节点什么都没返回，或返回了意外结果时，可能出现此错误。

解决方法是确保 Code 节点返回[预期的数据结构](/build/work-with-data/understand-n8ns-data-structure/)：

```javascript
[
  {
    "json": {
	  // your data goes here
	}
  }
]
```

如果你提供的代码返回了 `'undefined'` 而不是预期结果，也可能出现此错误。这种情况下，请确认 Code 节点中引用的数据在每次执行时都存在，且结构符合代码的预期。

## 'import' 与 'export' 只能出现在顶层 <a id="import-and-export-may-only-appear-at-the-top-level"></a>

在 Code 节点中使用 `import` 或 `export` 时会出现此错误。n8n 的 JavaScript 沙箱不支持它们，请改用 `require` 函数加载模块。

解决方法是把 `import` 语句改为 `require`：

```javascript
// Original code:
// import express from "express";
// New code:
const express = require("express");
```

## Cannot find module '\<module>' <a id="cannot-find-module-andltmoduleandgt"></a>

在 Code 节点中使用 `require` 但 n8n 找不到该模块时，会出现此错误。

:::caution
**仅限自托管**

[Cloud](/deploy/use-n8n-cloud/) 版本不支持导入模块。
:::

如果你[自托管](/deploy/host-n8n/) n8n，请按以下步骤操作：

* 把模块安装到你的 n8n 环境中。
  * 如果用 [npm](/deploy/host-n8n/install-options/install-with-npm/) 运行 n8n，把模块安装在与 n8n 相同的环境中。
  * 如果用 [Docker](/deploy/host-n8n/install-options/install-with-docker/) 运行 n8n，需要用包含该模块的[自定义镜像](https://docs.docker.com/build/building/base-images/)扩展官方 n8n 镜像。
* 设置 `NODE_FUNCTION_ALLOW_BUILTIN` 和 `NODE_FUNCTION_ALLOW_EXTERNAL` [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-modules-in-code-node/)，以允许导入模块。

## 使用全局变量 <a id="using-global-variables"></a>

有时你可能希望跨执行、以及在单次执行内设置和读取与工作流相关的简单全局数据。例如，在汇编一份包含项目更新列表的报告时，可能想带上上一份报告的日期。

要在工作流上直接设置、更新和读取数据，可在代码中使用[静态数据](/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/getworkflowstaticdata/)函数。数据既可以全局管理，也可以绑定到特定节点。

:::note
**尽量使用 Remove Duplicates**

如果想用变量来避免对同一批数据条目重复处理，可以考虑改用 [Remove Duplicates 节点](/integrations/builtin/core-nodes/n8n-nodes-base-removeduplicates/)。它可以把信息保存到执行之间，避免对相同条目重复处理。
:::

## 代码节点中无法访问凭据 <a id="cant-access-credentials-in-a-code-node"></a>

出于设计，Code 节点无法访问凭据，也接触不到 n8n 内部的凭据管理系统，这样可以避免敏感的身份验证数据泄露。

在 Code 节点里用表达式或 `this.getCredentials()`、`$getCredentials()` 之类的方法引用凭据会报错，例如 `this.getCredentials is not a function` 和 `$getCredentials is not defined`。

需要发起需要身份验证的 API 调用时，使用支持凭据的 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)。

要动态使用凭据，把选择凭据的逻辑放在 Code 节点之外处理：

* 用 [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/) 节点路由到使用不同凭据的节点。
* 直接在凭据字段中使用表达式，根据前序节点数据动态选择凭据。
* 用带 Custom Auth 的 HTTP Request 节点，通过表达式动态设置请求头、查询参数或请求体值。
