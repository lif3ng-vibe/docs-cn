# B3 锚点映射：windows.md（旧英文基线 77e8907 → 上游 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 github-slugger 对成稿实测）。
本章为净扩写（401 → 1041 行，diff +678/−38）：新增 ## 节 2 个、### 节 9 个、#### 节 1 个，删除节 0 个；旧 ##/### 节全部保留原译标题。中文页 555 行（不含 frontmatter 551 行正文）。
⚠️ 两处标题带 ⚠️ emoji：github-slugger 去掉 U+26A0 但保留变体选择符 U+FE0F，故其 slug 以不可见的 U+FE0F 开头（下表已按成稿实测记录；跨页深链这两节时需带上该字符）。

## Rule Of Thumb | 经验法则 | 经验法则
## Scenario A: Everything Inside WSL2 | 场景 A：全部在 WSL2 里 | 场景-a全部在-wsl2-里
## Scenario B: Native Windows With Docker Desktop | 场景 B：带 Docker Desktop 的原生 Windows | 场景-b带-docker-desktop-的原生-windows
### Managed launches (`run`, `continue`, `show`, …) use the native client | 托管启动（`run`、`continue`、`show`……）用原生客户端 | 托管启动runcontinueshow用原生客户端
## Scenario C: Prebuilt Release Binary (No Toolchain) | 场景 C：预构建发布二进制（无需工具链） | 场景-c预构建发布二进制无需工具链
### With Scoop | 通过 Scoop 安装 | 通过-scoop-安装
### If Smart App Control blocks `ai-memory.exe` | 当 Smart App Control 拦截 `ai-memory.exe` 时 | 当-smart-app-control-拦截-ai-memoryexe-时
## Scenario D: Native Windows Source Build | 场景 D：原生 Windows 源码构建 | 场景-d原生-windows-源码构建
### If the build fails with `os error 4551` | 构建报 `os error 4551` 时 | 构建报-os-error-4551-时
### Capture-policy support | 捕获策略支持 | 捕获策略支持
## Scenario E: Keep The Server Running (Native Windows Service) | 场景 E：让服务器常驻（原生 Windows 服务） | 场景-e让服务器常驻原生-windows-服务
### The logon entry `ai-memory setup` installs | `ai-memory setup` 安装的登录项 | ai-memory-setup-安装的登录项
### Antivirus / EDR | 杀毒软件 / EDR | 杀毒软件--edr
#### Security suites that rewrite AI-tool traffic | 改写 AI 工具流量的安全套件 | 改写-ai-工具流量的安全套件
### A real Windows service | 真正的 Windows 服务 | 真正的-windows-服务
### ⚠️ Do not launch the server from a Scheduled Task with `Start-Process` | ⚠️ 不要用 `Start-Process` 从计划任务启动服务器 | ️-不要用-start-process-从计划任务启动服务器（行首含 U+FE0F）
### WinSW | WinSW | winsw
### ⚠️ Run the service as the owning user when the data dir is in a profile | ⚠️ 数据目录在用户 profile 里时，把服务跑成属主用户 | ️-数据目录在用户-profile-里时把服务跑成属主用户（行首含 U+FE0F）
## Native Hook Command (Claude Code on Windows) | 原生命令钩子（Windows 上的 Claude Code） | 原生命令钩子windows-上的-claude-code
### Tuning the spool timings (high-latency instances) | 调整暂存时序（高延迟实例） | 调整暂存时序高延迟实例
## Support Tier: Experimental → Supported Exit Criteria | 支持层级：Experimental → Supported 退出标准 | 支持层级experimental--supported-退出标准
## Current Harness Caveats | 当前的外壳注意事项 | 当前的外壳注意事项
## Suggested Test Checklist | 建议的测试清单 | 建议的测试清单

## 本页自锚链接（站内引用用）

- `#场景-e让服务器常驻原生-windows-服务`（×4：经验法则新增条、场景 C、场景 D、注意事项首条）
- `#场景-c预构建发布二进制无需工具链`（×2，托管启动节内）
- `#场景-a全部在-wsl2-里`（Smart App Control 节内）
- `#原生命令钩子windows-上的-claude-code`（沿用旧译锚）
- `#支持层级experimental--supported-退出标准`（Smart App Control 节内「退出标准」）

## 跨页链接备查（本页引用、锚点归属他页）

- `install.md#one-step-native-install-installsh--ai-memory-setup` → `/install/#一键原生安装installsh--ai-memory-setup`（沿用 B1 install.map.md 既有锚点）
- `marker-file.md#capture-exclusions` → `/marker-file/#捕获排除capture-exclusions`（沿用现网既有锚点）
- `code-signing-policy.md` → `/code-signing-policy/`（本同步新增页；页级链接）
- `design-windows-code-signing.md` → `/design-windows-code-signing/`（本同步新增页；页级链接）
- `https-via-proxy.md#outbound-llm-calls-fail-behind-a-tls-inspecting-firewall` → 目标小节为上游本次新增，现网 https-via-proxy 中文页尚未含该节，本页暂以页级链接 `/https-via-proxy/` 呈现（不带锚点），待该页批次落地后可回填锚点

## 旧译保留情况

- 现网译文实为中间版本（已含场景 B `host.docker.internal` 段、`os error 4551` 节等），本批逐段核对后全部保留；仅以下段落按上游改写重译：场景 B 注册表代码块注释、Devin 路径段、场景 C 手工安装代码块注释、Tailwind 段、`.sh`/`.ps1` 回退条、`posix`/`posix-native` 条、BOM 段、OpenCode V1/V2 条。
- 场景编号标题（场景 A–E）沿用旧译措辞；场景 E 为上游新增，无旧锚对照。
