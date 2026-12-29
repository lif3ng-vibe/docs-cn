---
description: 将本地报告及其截图、一份 Markdown 文档或单张图片发布为私有的 LiteLLM artifact。
---

# 发布本地文件

<SinceVersion v="1.115.0" />

当你本地磁盘上已经有报告时，可以使用 `litellm_publish_files`。[已连接的智能体](../mcp_artifacts.md#connect-your-client)需要有权读取你选定的文件，并向你的网关发送一个 HTTP POST。网关还需要[共享 Redis](#gateway-setup)。

## 发布带截图的报告

假设 `report.html` 使用 `images/chart.png` 作为某张图片的来源。在你的编程智能体中打开报告所在文件夹，试试这条提示词。

```text
Use litellm_publish_files to publish
report.html and images/chart.png
as one private LiteLLM artifact.
Call it "Weekly report" and give
me the link.
```

打开链接并确认图表正常显示。LiteLLM 会把图片嵌入页面，读者无需访问你的文件夹就能看到。让智能体更新同一个 artifact，即可保住链接和它的读者。

你也可以只发布单个 UTF-8 Markdown（`.md`）或 HTML（`.html`、`.htm`）文件，或者一张 PNG、JPEG 或 WebP 图片。只有 HTML 可以附带其他文件。请恰好包含本地 `img src` 路径引用的那些图片，并把样式和脚本内联在页面里。

## 网关设置

如果网关已经使用共享 Redis 做协调，可以跳过这一步。否则，请让代理管理员通过网关的密钥管理器设置 `REDIS_URL`，在每个副本的 `config.yaml` 中加入下面的配置块，然后重启网关。

```yaml
general_settings:
  coordination_redis:
    url: os.environ/REDIS_URL
```

刷新客户端的工具列表。如果网关限制了可用工具，请同时放行 `litellm_publish_files` 和 `litellm_publish_artifact`。对于智能体直接写出的文档，无需 Redis 即可[内联发布内容](../mcp_artifacts.md#tools)。

## 自定义 MCP 客户端

上传必须在五分钟内完成。两次 MCP 调用要使用同一个用户密钥，并且每次都带上 `"litellm_tool_target": "litellm_artifacts"`。

1. 调用 `litellm_publish_files` 时传入 `files` 数组。每个文件都要给出相对路径 `name`、字节大小 `size` 以及小写十六进制的 `sha256`。先放 HTML 文件，再放它的图片。可选传入 `title`；如果是更新，在 `files` 旁边附带 `artifact_id`。
2. 以网关源（scheme、host 和端口）解析返回的 `upload_path`，其中已包含网关的路径前缀。按声明顺序向同一个网关 POST `multipart/form-data`，每个文件对应一个 `files` part。不要发送任何凭证，也不要跟随重定向。
3. 收到 HTTP 200 后，再次调用 `litellm_publish_files`，只带 `litellm_tool_target` 和返回的 `upload_id`。这次调用会发布页面并返回其链接。

每个用户在五分钟内最多可预留 12 次上传。单次上传最多包含 32 个文件。输入总量和最终页面都必须不超过 3 MiB。嵌入图片会增加体积，如果最终页面过大，请先压缩图片。
