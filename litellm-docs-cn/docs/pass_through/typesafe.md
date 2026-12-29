---
unlisted: true
---

# TypeSafe 透传已移除

TypeSafe 的 `/typesafe/...` 透传路由已在 `v1.113.0` 中移除。Jev 仍可通过统一的 `/v1/systemone` 与 `/v1/decisions` 端点使用。

配置你的 Jev 部署并更新请求，请参照[迁移指南](../decisions.md#migrate-from-typesafe-pass-through)。其中包含使用 base64 资源或 `input_image` 分片的 JSON 图片示例，以及所需的 `TypeSafe-Danger-Zone-Images` 请求头。
