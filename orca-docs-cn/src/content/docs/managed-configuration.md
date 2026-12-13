---
title: "托管配置（MDM）"
description: "在 macOS、Windows 与 Linux 上经 OS 级托管策略配置 Orca Desktop、orcad 与 Orca CLI。"
source: "https://orca.dev/docs/managed-configuration"
---

默认情况下 Orca 是 local-first 的，登录可选。管理员可以选择性地经 MDM（Jamf Pro、Kandji、Microsoft Intune、Fleet、Group Policy 或 Linux `/etc`）部署只读的 OS 级托管配置，用来关闭遥测或要求以获批的组织身份登录。

非托管机器不受影响，保持 Orca 默认的 local-first 行为。

## 策略位置

| 平台 | 位置 |
| --- | --- |
| **macOS** | `/Library/Managed Preferences/com.stablyai.orca.plist`（偏好域 `com.stablyai.orca`） |
| **Windows** | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\StablyAI\Orca` |
| **Linux** | `/etc/orca/managed-policy.json`（属主 `root:root`，权限 `0644`，不允许符号链接） |

## 配置键

| 键 | 类型 | 默认 | 行为 |
| --- | --- | --- | --- |
| `requireSignIn` | 布尔（或 DWORD `1`） | 设置了 `allowedOrgIds` 时为 `true` | 使用 Orca Desktop、`orcad` 或 `orca` CLI 前必须以获批组织身份登录。 |
| `allowedOrgIds` | `string[]` 或逗号分隔字符串 | _可选_ | 把登录与组织切换限制到特定组织 ID（`org_...`）。 |
| `ssoDomainHint` | 主机名字符串 | _可选_ | 登录时作为 `domain_hint` 传入，直达你的身份提供方。 |
| `offlineGraceHours` | 整数（`1`–`720`） | `72` | 已登录设备在要求在线刷新前可以离线继续工作的小时数。 |
| `disableTelemetry` | 布尔（或 DWORD `1`） | `false` | 无论本地设置如何都强制关闭桌面遥测。可单独使用，也可与 `requireSignIn` 搭配。 |

键名匹配不区分大小写（`RequireSignIn` 与 `requireSignIn` 都接受）。

## 安全模型

- **Fail-closed（失效即锁）：** 存在 OS 托管策略但格式错误、是符号链接或不可读时，Orca 以策略错误锁定，而不是回退到非托管模式。
- **端点固定：** 打包构建上存在生效的托管策略时，`ORCA_CLOUD_*` 环境覆盖被忽略。
- **全表面门禁：** 不合规期间，Orca 阻断工作区 shell、直接 PTY IPC，以及非鉴权的 `orcad` / CLI RPC。

## 经 Orca Cloud 部署

使用 Orca Cloud 的团队可以从 **Orca Cloud Console → Settings → Enterprise → Device management (MDM)** 下载预填好的 macOS `.mobileconfig` 描述文件、Windows `Orca.admx` / `Orca.adml` 模板、`.reg` 文件与 Linux `managed-policy.json` 配置，以及 Jamf、Kandji、Intune、Group Policy 的分步说明与验证指引。
