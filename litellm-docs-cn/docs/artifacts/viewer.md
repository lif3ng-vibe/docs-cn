---
description: 选择读者可以打开哪些 HTTPS 链接、哪些图片可以加载，以及 HTML Artifact 可以调用哪些 API。
---

# 允许外部链接、图片与数据

<SinceVersion v="1.115.0" />

默认情况下，Artifact 可以显示内嵌图片并运行内联 JavaScript。外部链接、远程图片与实时数据默认关闭。代理管理员可以为网关分别放行这三类权限。

这些权限只在已登录读者打开非公开 Artifact 时生效。公开页面与图库预览永远不会获得这些权限，即使查看者已登录也不例外。

## 选择目标地址

在仪表板中打开 **Artifacts**，选择 **Artifact settings**。选择一项设置，每行填写一个目标地址，然后选择 **Save changes**。每个列表最多接受 100 条。

| 设置 | 需要填写的内容 | 读者看到的效果 |
|---|---|---|
| **外部链接** | 选择 **Specific domains** 并填入诸如 `docs.example.com` 的主机名。 | 链接在新标签页打开之前，读者需要先确认目标地址。 |
| **外部图片** | 选择 **Specific domains** 并填入诸如 `images.example.com` 的主机名。 | 读者打开页面时图片会自动加载。 |
| **外部数据** | 选择 **Specific HTTPS origins** 并填入诸如 `https://api.example.com` 的源。 | HTML 脚本可以自动向该 API 发送请求。 |

对于链接与图片，`*.example.com` 会匹配其子域名；若要包含域名本身，需要单独添加 `example.com`。只有链接提供 **Any HTTPS destination** 选项。指向同一页面某个区块的链接以及内联 JavaScript 控件，无需外部链接权限即可使用。

对于数据，需要带上协议（scheme）以及任何非标准端口；不要包含路径、通配符与凭证。一个源会放行对该源上**所有路径**的请求，因此只应放行可信的 API。LiteLLM 不提供任何凭证，且该 API 必须允许跨源请求（CORS），脚本才能读取响应。

## 在配置中管理目标地址

如果要在 `config.yaml` 中管理某项设置，直接把它的列表加在 `general_settings.artifact_settings` 之下，然后重启网关。请把下面的示例目标地址替换为你信任的地址。

```yaml
general_settings:
  artifact_settings:
    allowed_link_domains: ["docs.example.com"]
    allowed_image_domains: ["images.example.com", "*.images.example.com"]
    allowed_data_origins: ["https://api.example.com"]
```

配置文件中的列表会显示为 **Managed by config**。空列表（`[]`）表示关闭该权限；省略某个字段则允许管理员在仪表板中自行管理。仅对链接而言，`["*"]` 表示放行任意 HTTPS 目标。如果仪表板中已保存的列表无效，LiteLLM 会把该列表当作空列表处理，其余有效设置不受影响。

要验证设置，可以打开一个私有 Artifact，其中包含指向已放行域名的链接。选中该链接，确认 **Open external link?** 弹窗显示的是预期的目标地址，然后选择 **Open link** 继续访问。

## 页面的展示方式

Markdown 支持大纲、表格、列表与代码块，内嵌的 HTML 会以文本形式显示。被拦截的链接会显示为文本，被拦截的图片会显示其替代文本（alternative text）。

仪表板在把 HTML 载入沙箱化的 frame 之前会先检查访问权限。CSS 与 JavaScript 必须保持内联。页面无法读取仪表板的 cookie 或存储，无法让仪表板跳转，也无法提交表单或弹出窗口。

但沙箱并不能保证浏览器完全不对外发起连接，WebRTC 之类的浏览器功能仍可能联系其他站点。与页面交互之前，请先确认它的发布者；切勿在 Artifact 中输入密码或 API 密钥。
