---
title: 语言支持
description: CodeGraph 能解析的每种语言，以及它识别的扩展名。
---

语言支持依据文件扩展名自动启用——没有任何需要配置的东西。

| 语言 | 扩展名 | 状态 |
|---|---|---|
| TypeScript | `.ts`, `.tsx` | 完全支持 |
| JavaScript | `.js`, `.jsx`, `.mjs` | 完全支持 |
| ArkTS（鸿蒙 HarmonyOS） | `.ets` | 完全支持（TypeScript 的一切，外加 ArkUI `@Component` / `@ComponentV2` 结构体及其装饰器、`build()` 视图树、状态 → `build()` 重渲染、`@ohos.events.emitter` 事件、`router.pushUrl` 页面链接，以及 ohpm workspace 模块） |
| Python | `.py` | 完全支持 |
| Go | `.go` | 完全支持 |
| Rust | `.rs` | 完全支持 |
| Java | `.java` | 完全支持 |
| C# | `.cs` | 完全支持（MediatR `Send` / `Publish` 会链接到对应的处理器） |
| ASP.NET Razor / Blazor | `.cshtml`, `.razor` | 标记链接：`@model`、`@inherits`、`@inject`、`@typeof` 与 Blazor 组件标签链接到它们点名的 C# 类型；内联 `<script>` 块调用的东西链接到定义它的 JavaScript |
| PHP | `.php` | 完全支持 |
| Ruby | `.rb` | 完全支持 |
| C | `.c`, `.h` | 完全支持 |
| C++ | `.cpp`, `.hpp`, `.cc` | 完全支持 |
| Objective-C | `.m`, `.mm`, `.h` | 部分支持（类、协议、方法、`@property`、`#import`、消息发送；`.mm` ObjC++ 可能解析不完整） |
| Metal | `.metal` | 完全支持（顶点/片元/内核函数、结构体、类型别名、调用边——MSL 按 C++ 解析，并处理 `[[attribute]]` 标注） |
| CUDA | `.cu`, `.cuh` | 完全支持（内核与设备/主机函数、结构体、类、经 `<<<grid, block>>>` 启动的主机 → 内核调用；普通 `.h` / `.hpp` 头文件里的 CUDA 按内容识别） |
| Swift | `.swift` | 完全支持 |
| Kotlin | `.kt`, `.kts` | 完全支持 |
| Scala | `.scala`, `.sc` | 完全支持（类、trait、方法、类型别名、Scala 3 枚举） |
| Dart | `.dart` | 完全支持 |
| Svelte | `.svelte` | 完全支持（脚本提取、Svelte 5 runes、SvelteKit 路由） |
| Vue | `.vue` | 完全支持（script + script-setup、Nuxt 页面/API/中间件路由） |
| Astro | `.astro` | 完全支持（frontmatter + 脚本提取、模板中的组件/调用引用、`src/pages/` 路由） |
| Liquid | `.liquid` | 完全支持 |
| Pascal / Delphi | `.pas`, `.dpr`, `.dpk`, `.lpr` | 完全支持（类、记录、接口、枚举、DFM/FMX 窗体） |
| Lua | `.lua` | 完全支持（函数、方法、局部变量、`require` 导入、调用边） |
| R | `.R`, `.r` | 完全支持（函数、带方法的 S4/R5/R6 类、`library`/`require` 导入、`source()` 文件引用、调用边） |
| Luau | `.luau` | 完全支持（在 Lua 基础上增加类型化签名、`type` 别名、Roblox `require`） |
| CFML | `.cfc`, `.cfm`, `.cfs` | 完全支持（基于标签的 `<cfcomponent>` / `<cffunction>` 与 script 的 `component { ... }` 两种风格、`extends` / `implements`、内嵌 `<cfscript>`、调用边） |
| COBOL | `.cbl`, `.cob`, `.cpy` | 完全支持（程序、节与段落及 PERFORM / GO TO 调用、`CALL 'literal'` 跨程序调用、COPY 拷贝簿（含独立的 `.cpy` 文件）、DATA DIVISION 的记录与字段、EXEC CICS LINK / XCTL 与 EXEC SQL INCLUDE 目标；定长与自由格式均支持） |
| Visual Basic .NET | `.vb` | 完全支持（类、Module、接口、结构、枚举、属性、事件、`Declare` P/Invoke、`Handles` / `WithEvents`、`Inherits` / `Implements` 边、调用边、LINQ） |
| Erlang | `.erl`, `.hrl`, `.escript`, `.app.src`, `.app` | 完全支持（按元数分组的函数、`-spec` 签名、record、`-type` / `-opaque` 别名、`-define` 宏、`-include` / `-import` 边、本地调用与 `mod:fn` 远程调用、`spawn` / `apply` 风格调用、`gen_server:call` / `cast(?MODULE)` 到模块自己的处理器、`-behaviour` 链接） |
| Solidity | `.sol` | 完全支持（合约、库、接口、结构体、枚举、modifier、事件、错误、状态变量、`import` / `using` 指令、`emit` / `revert` 调用） |
| Terraform / OpenTofu | `.tf`, `.tfvars`, `.tofu` | 完全支持（资源、数据源、模块、变量、输出、provider、`locals`；`var.` / `local.` / `module.` 与资源引用，按 Terraform 的按目录作用域；模块调用链接到子模块的变量、输出与文件；`.tfvars` 赋值链接到它们设置的变量） |
| Nix | `.nix` | 完全支持（函数、`let` / 属性集绑定、`inherit`、`import ./path` 文件边、NixOS 模块 `imports` 列表与 `callPackage` 文件边、调用边，以及从设置处链接到声明模块的 module-system 选项） |
