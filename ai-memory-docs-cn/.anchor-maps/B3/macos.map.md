# B3 锚点映射——macos.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测，逐条核对）。
本批为净增改（英文 diff +378/−19）：新增 ## 节 2 个、### 节 4 个，删除节 0 个；旧 ##/### 节全部保留，中文页 296 行（旧 120 行）。

## Rule Of Thumb | 经验法则 | 经验法则
## Scenario A: Prebuilt Release Binary (Recommended, No Toolchain) | 场景 A：预构建发布二进制（推荐，无需工具链） | 场景-a预构建发布二进制推荐无需工具链
## Scenario B: Source Build | 场景 B：源码构建 | 场景-b源码构建
## Scenario C: Docker Wrapper | 场景 C：Docker 包装器 | 场景-cdocker-包装器
## Scenario D: Menu bar app | 场景 D：菜单栏应用 | 场景-d菜单栏应用
## Run as a Login Service (launchd) | 以登录服务运行（launchd） | 以登录服务运行launchd
### Privacy controls and Full Disk Access | 隐私控制与全盘访问（Full Disk Access） | 隐私控制与全盘访问full-disk-access
### Coming from systemd | 来自 systemd | 来自-systemd
### Bearer token | Bearer token | bearer-token
### Removing the agent | 移除 LaunchAgent | 移除-launchagent
## Hook Platform on macOS | macOS 上的钩子平台 | macos-上的钩子平台
## Troubleshooting on macOS | macOS 故障排查 | macos-故障排查
## Suggested Test Checklist | 建议的测试清单 | 建议的测试清单

## 深链热点（其他页指向本页）

- 上游 `macos.md#scenario-d-menu-bar-app`（菜单栏应用场景）→ 站内 `/macos/#场景-d菜单栏应用`（标题沿用旧译「场景 A/B/C/D…」措辞，锚点存在）
- 上游 `#scenario-a-prebuilt-release-binary-recommended-no-toolchain` → `#场景-a预构建发布二进制推荐无需工具链`
- 上游 `#scenario-b-source-build` → `#场景-b源码构建`；`#scenario-c-docker-wrapper` → `#场景-cdocker-包装器`
- 上游 `#privacy-controls-and-full-disk-access` → `#隐私控制与全盘访问full-disk-access`
- h1：macOS Support | macOS 支持 | macos-支持（页首，本表按惯例不列 ##/### 行）

## 本页自锚链接（已用上述新锚点重算，micromark/github-slugger 校验通过）

`#场景-d菜单栏应用`（×2）、`#场景-a预构建发布二进制推荐无需工具链`、`#场景-b源码构建`、`#场景-cdocker-包装器`、`#隐私控制与全盘访问full-disk-access`

## 站内/站外链接处理备查

- `install.md#one-step-native-install-installsh--ai-memory-setup` → `/install/#一键原生安装installsh--ai-memory-setup`（现网 install.md 既有锚点）
- `install.md#keeping-ai-memory-up-to-date` → `/install/#保持-ai-memory-最新`（现网 install.md 既有锚点）
- `external-lifecycle.md#choose-one-capture-path-before-launching` → 目标页属本同步新增页清单、中文锚点未定，暂以页级 `/external-lifecycle/` 呈现，待该页批次落地后回填
- `windows.md#tuning-the-spool-timings-high-latency-instances` → `/windows/#调整暂存时序高延迟实例`（沿用现网 B2 既有锚点）
- `marker-file.md#capture-exclusions` → `/marker-file/#捕获排除capture-exclusions`（沿用现网 B2 既有锚点）
- 清单外目标 → 上游 GitHub blob 绝对链接：`../README.md#docker` → https://github.com/akitaonrails/ai-memory/blob/main/README.md#docker ；`../companions/ai-memory-macos/README.md` → https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-macos/README.md
- 上游 issue 引用：#546 为链接；#1514、#2936、#1044 上游原文即纯文本（#NNNN），本页保持纯文本

## 建议新增 GLOSSARY 术语

- menu extra → 菜单栏附加项（menu extra）（index.md 现网已用此译名）
- Full Disk Access → 全盘访问（Full Disk Access）
- notarization → 公证（notarization）
- launchd、LaunchAgent、launchctl、plist、menu extra 等 macOS 专有名不译（可入「不译名单」）
