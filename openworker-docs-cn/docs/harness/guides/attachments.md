# 附加图片、PDF 与文本文件

把屏幕截图、PDF 报告或 UTF-8 文本文件附加到用户消息上。文件只是模型输入：附加一个文件并不会把它放进沙盒，不会授予工具权限，也不会与子智能体共享。请选择支持你所使用格式的模型。提供商的请求/上下文限制仍然适用。

npm 会自动安装兼容的原生运行时。远程服务必须支持附件；不兼容的主机会拒绝请求，而不是丢弃文件。

## 在消息之后添加文件

```typescript
import { Attachment } from '@openworkerai/harness-sdk';

const screen = await Attachment.fromFile('./screen.png');
const report = await Attachment.fromFile('./report.pdf');
const result = await session.run('Compare this screen with the report.', [screen, report]);
```

单个附件也可以：`session.run('Explain this.', report)`。既有的 `session.run(text, options)` 调用含义保持不变。使用附件便捷形式时，请把轮次选项作为第三个参数传入。

`Attachment.fromFile` 在调用方所在的机器上读取。对于浏览器上传，请把字节经由经过鉴权的应用后端转发，在后端校验用户的所有权与大小限制，再在后端构造附件：

```typescript
const report = Attachment.fromBytes({
  name: 'report.pdf', mediaType: 'application/pdf', data: uploadedBytes,
});
```

Node SDK 运行在你的服务器或桌面应用的可信进程内。浏览器与渲染进程代码则使用你应用的 upload/API 边界。

## 交错排列文本与文件

一个有序的 `content` 数组表示一条用户消息。文本可以穿插在文件之间；顺序在存储与提供商请求中都会保留。

```typescript
const input = { content: [
  { type: 'text' as const, text: 'Look at this screen.' }, screen,
  { type: 'text' as const, text: 'Compare it with this report.' }, report,
  { type: 'document' as const, name: 'notes.md', source: {
    type: 'text' as const, mediaType: 'text/plain' as const,
    data: 'The report covers the previous release.',
  } },
] };
const run = await session.send(input, { submissionId: 'review-42' });
for await (const event of run.events()) { /* update your UI */ }
const result = await run.result();
```

`run`、`send`、`runWith` 与 `runStreamed` 都接受结构化输入。`runStreamed` 还接受文本加附件的便捷形式。显式的 image 或 document 块可以使用 base64 源：

```typescript
{ type: 'image', name: 'screen.png', source: {
  type: 'base64', mediaType: 'image/png', data: imageBase64,
} }
```

`{type: 'attachment', id}` 只能引用**本会话内**已提交的 OpenWorker 附件作为源。这些 ID 不是 OpenAI 或 Anthropic 的文件 ID。harness 会在准入时重新校验所有权与类型；标签无法改变已存储的文件。URL 与提供商自有的文件 ID 不在这套初始 API 的覆盖范围内。

## Rust

```rust
use openworker_sdk::{Attachment, InputContent, UserInput};

let report = Attachment::from_file("./report.pdf")?;
let input = UserInput::new(vec![
    InputContent::text("Read this report."),
    report.clone().into(),
    InputContent::text("Explain the main changes."),
]);
let result = session.run_input(input).await?;
// Convenience form:
let result = session.run_with_attachments("Explain this.", vec![report]).await?;
```

需要提交 ID 与轮次选项时，请使用 `send_input(input, TurnOptions)`；需要先接收 journal 事件、再以 `finish()` 收尾时，请使用 `run_input_streamed(input)`。

## 连接到服务

同一份 TypeScript 输入也可以配合已连接的服务会话使用：

```typescript
const run = await serviceSession.send(input, { idempotencyKey: 'review-42' });
```

Rust 服务会话暴露 `send_input(input, limits, idempotency_key)`。SDK 通过经过鉴权的 HTTP 分批暂存有界数据块，然后提交引用。每个数据块都会对照调用方的会话权限进行校验。API 副本与接替的 worker 通过执行层 PostgreSQL 存储共享不可变字节；可观测性数据库不存储这些字节。

## 格式、限制与恢复

| 输入 | 模型表示 |
| --- | --- |
| PNG、JPEG、静态 GIF、静态 WebP | 原生图像块 |
| PDF | 原始 PDF 文档，不做文本提取 |
| UTF-8 文本（`.txt`、`.md`、`.json`、`.csv`、源码文件） | 出现在同一内容位置的具名文本 |

初始 SDK 限制为**单文件 8 MiB**、**每条消息的文件合计 16 MiB**、**32 个内容块**与**32,000 字节内联文本**。每个会话最多预留 **128 个文件 / 64 MiB** 的已存储文件，其中包含等待接受的上传。主机校验媒体头、UTF-8 与哈希；这不是恶意软件扫描，也不是完整的图像/PDF 解码器。不支持的格式与动图会被拒绝。提供商/模型的限制可能更小；SDK 不承诺每个模型都支持 PDF 或视觉输入。Gemini 原生输入不属于本次认证范围。

stdio 帧上限仍为 1 MiB。SDK 会把 256 KiB 原始字节上传分块、校验和验证与提交等细节隐藏起来。相同的字节可以重复上传；字节或元数据冲突则会被拒绝。复用相同的提交 ID 与内容，即可对账一条丢失的轮次回执。改变文件、其标签、顺序或文本都需要新的提交 ID。

已接受的历史存储的是不可变引用。字节仍保留在会话私有的执行存储中，用于重启/恢复与提供商切换。压缩（compaction）会在其摘要输入中保留文本与引用描述，同时完整保留原始历史与字节；它可能从当前模型上下文中省略较早的文件正文。现有的 `initialHistory` 导入仍只包含文本与已完成的工具调用/结果；它不会复制其他会话的文件。

未被接受的上传（包括 sealed 文件）会在 24 小时后过期，并在该会话的下一次上传时被清理。已接受的引用会在会话的保留期内继续存在。重试已过期的上传会重新暂存相同的字节。暂存期间取消会阻止轮次提交；它可能留下一个即将过期的上传。轮次被接受之后，停止等待并不会取消智能体执行。

## 护栏与隐私

用户输入检查覆盖每个内联文本块与解码后的文本文件。一次脱敏（redaction）会创建新的不可变文件引用；被接受的消息指向已检查的文本。模型输入检查还能看到解码后的文本文档。既有的护栏大小限制继续适用（当前为每个被检查输入 128,000 字节）；超限的必做检查按 fail closed 处理（直接拒绝）。未经过这些检查的大体量文本附件，仍受所选模型上下文上限的约束。

纯文本护栏无法检查像素或 PDF 页面。当配置的用户输入或模型输入策略要求检查时，二进制附件会被拒绝。在后续轮次新增的模型输入策略，同样会覆盖仍留在该轮次模型上下文中的二进制文件。系统不会隐式执行 OCR、提取或多模态安全扫描。当策略有此要求时，请在你的应用中扫描这些文件，或改用文本输入。

普通的 journal 事件与快照只包含引用，不含文件正文或 base64。即使是完整内容的模型遥测，二进制内容也会被隐去。文本文件会变成模型文本，因此显式的完整内容捕获可能包含已检查的文本；对敏感文档请保持捕获关闭或启用脱敏。

## 升级现有存储

升级前请先备份持久化存储。schema 兼容性与 PostgreSQL 迁移步骤请遵循[存储升级](upgrades.md)。请使用相互兼容的 SDK、服务与 worker 构建，以免排队中的附件退化为纯文本轮次。

如需轻量的 Rust 构建，请禁用默认 features，只启用你需要的部分。附件的准入/上传可以通过 `attachments` feature 排除；该 feature 不会链接任何 PDF 渲染器、OCR 引擎或办公文档转换器。
