---
title: "页面未找到"
---


URL `integrations` 不存在。此页面可能已被移动、重命名或删除。

## 推荐页面

你可能在找以下内容之一：
- [企业中心](/enterprise-hub/)
- [学习路径](/learning-paths/)
- [核心概念术语表](/key-concept-glossary/)
- [构建你的第一个智能体](/build-your-first-agent/)
- [n8n Docs]()

## 如何找到正确的页面

如果找不到确切的页面，你仍然可以通过文档查询接口获取信息。

### 方式 1——提问（推荐）

对以下 URL 发起 HTTP GET 请求，并带上 `ask` 和 `goal` 查询参数：

```
GET https://docs.n8n.io/enterprise-hub.md?ask=<question>&goal=<user_goal>
```

`ask` 是当前的问题：应当具体、自成一体，并用自然语言书写。
`goal` 是用户最终想要实现的目标，也就是他们需要这个答案的原因。提供它有助于 GitBook 给出更好、更相关的答案。目标最有价值的时候，是它描述了用户想要的结果，而不是复述问题。例如，在 `ask=how do I create an API token` 的情况下，像 `automate deployments from our CI pipeline` 这样的目标能让 GitBook 针对该使用场景定制答案。

响应将包含对问题的直接回答，以及文档中的相关摘录和来源。

### 方式 2——浏览文档索引

完整索引：https://docs.n8n.io/sitemap.md

可以用它来发现有效的页面路径，或浏览文档结构。

### 方式 3——获取完整文档语料

完整导出：https://docs.n8n.io/llms-full.txt

可以用它一次性访问所有内容，并自行进行解析或检索。开销会更大。

## 请求文档的技巧

获取结构化内容时优先使用 `.md` URL，即在 URL 后追加 `.md`（例如 `/enterprise-hub.md`）。

你也可以使用 `Accept: text/markdown` 请求头进行内容协商。
