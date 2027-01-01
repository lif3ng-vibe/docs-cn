---
title: "界面语言"
description: "内置 Web 界面与面向人的 CLI 输出支持英语（en）、巴西葡萄牙语（pt-BR）与阿根廷西班牙语（es-AR），英语仍是 CLI 默认语言。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/localization.md"
---


内置 Web 界面与面向人的 CLI 输出支持英语（`en`）、巴西葡萄牙语（`pt-BR`）与阿根廷西班牙语（`es-AR`）。英语仍是 CLI 默认语言。区域标签选取的是该语言唯一的一份目录（catalog），无论这个语言是在哪里读到的：`en-AU` 或 `en_CA.UTF-8` 给出英语，`pt-PT` 给出巴西葡萄牙语，而每一个西班牙语 locale（`es`、`es-MX`、`es_ES.UTF-8` 等）都使用 `es-AR` 目录。

```sh
ai-memory --language pt-BR status
ai-memory --language es-AR --help
AI_MEMORY_LANGUAGE=es-AR ai-memory doctor
```

要持久化终端偏好，请在 `config.toml` 里设置顶层 `language = "pt-BR"`。优先级依次为 `--language`、`AI_MEMORY_LANGUAGE`、配置文件，最后是英语。帮助与参数校验错误在配置加载之前就能工作，因此它们使用旗标或环境变量偏好。`ai-memory run` 中位于智能体外壳（harness）之后的 `--language` 属于那个外壳，与其余原生参数一样。

Docker 与 Podman 包装器会把 `AI_MEMORY_LANGUAGE` 传给辅助容器。你也可以把 `--language` 放在命令之前。例如 `ai-memory --language pt-BR show` 仍在主机上发现项目，而 `ai-memory --language es-AR backup --to /tmp/snapshot.tar.gz` 会把归档写到主机路径。

Web 界面在每次请求上协商 `Accept-Language`。语言选择器会保存一个 `ai_memory_language` 偏好 cookie，作用域限定在该安装的 URL 前缀上。它优先于浏览器头。两个操作者可以在同一台服务器上使用不同的语言。HTML 响应携带 `Content-Language`，并按语言头与 cookie 变化；JSON API 则不会。一次性的 `setup --web` 向导使用启动它的 CLI 的语言，并把该语言传给其 setup 子进程。

## 翻译边界

需要本地化的是应用自有的界面文本、无障碍标签、面向人的报告、确认问题、帮助与解释性错误信息。命令名、旗标、标识符、路径与可复制的命令保持原样。确认提示在每种语言里都接受相同的答案：`y`/`yes`、葡萄牙语 `s`/`sim` 与西班牙语 `s`/`si`/`sí`，大小写均可。必须识别拒绝的提示（如 `--yolo` 警告）还会在 `n`/`no` 之外拒绝 `não`/`nao`——后者已覆盖西班牙语。

不要翻译 JSON 键或值、MCP payload、存储的页面、对话内容、生成的智能体指令、生成的配置文件、日志事件身份，或由操作系统、提供方（provider）或第三方工具给出的诊断细节。这些内容要保持可供自动化使用，并保留其原始证据。已知的固定认证错误在展示边界本地化；其线上表示保持不变。未知的诊断文本原样保留。随附的产品指南与发布说明保持其源语言。

### 生成记忆的语言

生成记忆文字的语言与界面语言是分开的。默认情况下，整编（consolidation）、做梦（dream）合并、引导（bootstrap）与自动改进（auto-improvement）都以各自输入的主导语言书写文字。设置 `[consolidation] output_language`（例如 `"English"`）可强制它们全部使用一种语言。证据引文、代码、标识符、路径与原始会话历史始终逐字保留。

### 已知缺口

在 `pt-BR` 与 `es-AR` 之下，以下字符串仍以英语出现：

- 在运行时拼装并按值传递的文本，因此永远不会作为已知模板进入目录。`--jail` 摘要与 Web 的无效 URL 错误（如 `invalid session id`）就是例子。漂移测试只看得到格式串字面量，因此抓不到这类消息。
- 日志输出（`tracing`），这是刻意为之。
- Web 文档页面里随附的指南。它们有葡萄牙语版本但没有西班牙语版本，因此 `es-AR` 显示英文文本。

## 目录与归属

Fluent 资源位于 `crates/ai-memory-core/locales/<language>/` 之下：

- `common.ftl`：经过时间、状态标签与固定协议错误。
- `cli.ftl`：面向人的命令输出与交互式提示。
- `cli-help.ftl`：clap 命令与参数描述。
- `web.ftl`：HTML、渐进增强（progressive enhancement）与 setup 向导文本。
- `diagnostics.ftl`：源码里保持英语的 CLI 错误与状态行，以及在 Rust 中定义的固定 Web 标签，如功能状态与指南标题。

资源用 `include_str!` 嵌入。Cargo 构建出完整二进制；没有运行时目录下载、JavaScript 包或额外的构建步骤。核心 `Localizer` 在 `Arc` 之后持有并发的 Fluent 包（bundle），因此克隆一个上下文很廉价。配置只解析一次 CLI 上下文；Web 中间件从路由器持有的目录中选出请求局部的上下文。不存在可变的全局语言。

英语目录是参照与回退。修改措辞时保持消息 ID 稳定。为新消息使用描述性命名，对译者可能需要调整顺序的值使用具名参数：

```rust
let text = i18n.format("cli-http-server-response", &[
    ("method", method.to_string()),
    ("path", path.to_owned()),
    ("status", status.to_string()),
    ("detail", detail.to_owned()),
]);
```

命令深处的 CLI 错误与状态行在源码里保留其英语格式串，测试与日志依赖它。`Localizer::diagnostic` 在终端边界识别渲染后的文本并返回翻译，同时保留它捕获到的值。命令退出时打印的失败信息及其因果链上的每一项都会自动经过它。它不认识的文本原样保留，因此操作系统、库与提供方的细节得以保全。`diagnostics.ftl` 中每个英语值都必须等于源格式串。新增一条 `bail!`、`anyhow!`、`.context` 或 `diagnostic` 消息意味着要把它同时加进两份目录；`every_cli_diagnostic_has_a_catalog_entry` 测试会列出任何缺失项。命令继续运行期间打印的、插值了任何值（错误、警告、工作流（workstream）、项目或画像（profile）名）的行改走 `localization::diagnostic(i18n, format!(…))`，它以同样的方式翻译，然后中和终端控制字符；钩子警告从 `process_diagnostic` 得到同样处理，`run` 与恢复、续跑或报告其工作流的那些命令的目录行使用 `localization::format`，其他引用了错误、原因或 workspace/project 名的目录行也一样（仓库随附的标记文件（marker file）或服务器会提供这些值）。Web 模板对 Rust 传给它们的固定文本使用 `label`——同一套查找。钩子命令在配置加载之前运行，因此只遵循 `AI_MEMORY_LANGUAGE`。为粘贴而打印的注释配置片段与其他生成配置一样保持英语。

类型化的 Fluent 值用 `message`，数字复数选择器用 `count`。翻译完整的屈折短语；不要拼接英语后缀。`one`、`two` 与 `three` 是为 askama 提供的位置参数便利写法，其钉住的版本不支持在模板里构造参数数组。它们的参数是 `value0`、`value1` 与 `value2`。把一句话连同其值（作为参数）放在一条消息里；不要在模板里用片段拼装句子。

Askama 会转义普通的翻译文本与替换值。绝不要把一条翻译标记为安全 HTML，只有一个例外：`rich` 与 `rich_one` 先转义整条消息，再把它的 `` `backtick` `` 片段变成 `<code>`，因此句子可以携带一个代码记号，它们的输出可以使用 `safe` 过滤器。在脚本内使用 `js`、`js_one`、`js_two` 或 `errors_js`：它们产出 JSON，并转义 HTML script 定界符与 Unicode 行分隔符。只有这些已经编码的值可以使用 askama 的 `safe` 过滤器。渐进增强必须对显示值使用 `textContent`。

脚本通过 id、class、role 或 `data-*` 属性查找元素，绝不通过 `aria-label`、`title` 或 `placeholder` 这类被翻译的属性：翻译后的值随读者的语言变化，选择器在英语之外就匹配不到了。有一个测试会扫描每个模板与脚本中的这类选择器。

## 新增语言或消息

把全部五份英语资源复制到一个新的 BCP 47 语言目录里并翻译，然后在 `ai-memory-core::i18n` 中注册该标签、可接受的别名与嵌入资源。把该语言加入浏览器选择器以及 `bin/ai-memory` 与 `bin/ai-memory.ps1` 的 `upgrade` locale 检查。保留每条消息中的参数；用 Fluent 选择器处理该语言的复数形式。翻译行文中的技术记号保持不变。

一条新消息在同一次变更里必须属于每种随附语言。帮助 ID 遵循命令/参数路径，如 `cli-help-root-status-json-help`。CLI 元数据测试会把参照目录与 clap 比较，因此编辑帮助描述或新增旗标也要求更新其目录条目。这些资源是普通的 UTF-8 文本；贡献者可以直接编辑。

## 验证

运行仓库常规的格式化、clippy、测试与依赖门禁。翻译工作期间的聚焦检查是：

```sh
cargo test -p ai-memory-core i18n::tests
cargo test -p ai-memory-cli --lib localization::tests
cargo test -p ai-memory-web localization --all-features
```

测试校验 Fluent 语法、重复 ID、语言对齐、参数对齐、CLI 帮助漂移、CLI 诊断覆盖、语言协商与隔离、脚本转义、不依赖翻译文本的选择器、不变的 API 响应，以及带葡萄牙语 HTML 的管理门禁。修改浏览器消息时，请检视每种语言下渲染出的页面，并核查键盘导航、标签、长文本与小屏幕布局。
