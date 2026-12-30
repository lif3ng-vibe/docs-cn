# raea 镜像站汉化术语表（GLOSSARY）

来源：raea.io 全站（157 页）+ 上游仓库 README。供并行子代理注入与终检 grep。

## 基本规范

- 中文全角标点（，。：；？！、（）""——）；中英文/数字之间一个半角空格；代码内半角。
- 引号统一用 ""（不用「」）；破折号——不带空格。
- 意译；术语首次出现可附英文原词「合成（composition）」；产品名/工具名不译。
- `⟦i⟧` = 行内标签占位符（`<a>`/`<strong>` 等开闭标签）；`«N»` = 受保护内容（代码片段等）——**两类 token 必须原样保留**（编号、数量不变），位置可按中文语序调整；token 外的文字才翻译。
- HTML 实体（`&#39;` 等）= 对应标点（' 等），译文中直接写中文标点，不要把实体抄进译文。
- 译文不要写 HTML 实体、不要写 `<`、`>`、`&`（工具会统一转义）。

## 不译名单

raea、Render Anything Engine (for Anyone)、Bevy、Godot、GodotJS、React、React Three Fiber、R3F、TypeScript、TS、JavaScript、Rust、Cargo、Vite、Claude Code、Cursor、Codex、Windsurf、Gemini CLI、GitHub、Git、Git LFS、Docker、Blender、YouTube、LinkedIn、Bluesky、Discord、X（推特）、npm、npx、Node、GPU、CPU、VRAM、macOS、Windows、Linux、CUDA、Metal、Vulkan、WebGL、WebGPU、mp4、webm、LFS、CLI、SDK、API、URL、HTTP、JSON、YAML、TOML、props、hook、ECS、entity、camera（代码语境 Camera3d）、og、sitemap、llms.txt、MCP、OG（Open Graph 语境）、gpt、Claude、Sonnet、Opus、Hermes、Kling、Veo、Sora。

- CLI 子命令与其参数一律不译：`raea init / render / play / export / export-game / playable / bundle / app / run / workspace / add / check / goal / make / motion / review / scene / story / plan / check` 等（出现在 `⟦i⟧` 代码语境或表格命令列时原样保留）。
- 文件名、路径、配置键、环境变量、报错原文、代码、命令输出一律不译。
- TS / JS / 3D（语言/技术徽标）不译。

## 术语表（英文 → 中文）

| 英文 | 中文 | 备注 |
|---|---|---|
| agent | 智能体 | 全站核心词 |
| coding agent | 编码智能体 | |
| agent skill | 智能体技能 | |
| agent key | 智能体密钥 | |
| primary (the workspace's primary) | 主智能体 | 工作区首选模型 |
| composition | 合成 | raea 的作品单位；标题语境可用「合成作品」 |
| component | 组件 | React 组件 |
| workspace | 工作区 | |
| project | 项目 | |
| feed | 动态 | 项目/Inbox 的内容流 |
| Inbox | 收件箱 | UI 名 |
| New chat | 新会话 | UI 名 |
| chat | 会话 | |
| library / libraries | 素材库 | 媒体资产库 |
| publish | 发布 | |
| plugin | 插件 | |
| scene | 场景 | |
| timeline | 时间线 | |
| frame | 帧 | |
| keyframe | 关键帧 | |
| cut | 片段 | 剪辑语境；动词「剪」 |
| still | 静帧 | 一帧静态画面 |
| board | 分镜板 | |
| sound | 声音 | 作品类型之一 |
| game | 游戏 | |
| playable | 可玩版 | 导出的可玩游戏 |
| render（动词） | 渲染 | |
| render（名词，成品） | 成片 | 「a render」= 一部成片；按语境取舍 |
| render memory | 渲染内存 | |
| headless | 无头 | headless render 无头渲染 |
| export | 导出 | |
| bundle | 打包 | |
| review | 审阅 | |
| notes | 批注 | review-and-notes 语境 |
| share for review | 分享审阅 | |
| inspect | 检查 | inspect 教程语境 |
| storage | 存储 | |
| search | 搜索 | |
| vector search | 向量搜索 | |
| connection | 连接 | 发布渠道账号连接 |
| plan | 套餐 | pricing 语境 |
| cloud | 云端 | |
| consolidate | 归并 | Inbox 折叠归纳 |
| pin | 固定 | 固定的卡片 |
| ungroup | 取消分组 | |
| trace | 轨迹 | SDK 调用轨迹 |
| spawn | 生成 | Bevy ECS 语境 |
| entity | 实体 | Bevy ECS 语境 |
| system | 系统 | Bevy 系统语境 |
| motion graphics | 动态图形 | |
| 3D | 3D | |
| denoise | 降噪 | |
| upscale | 超分 | 放大分辨率 |
| rerender | 重渲染 | |
| hypervector | 超向量 | learn/hypervectors |
| K on the GPU | GPU 上的 K | learn/k-on-the-gpu 标题 |
| lightbake / Lightbench | 光照烘焙 / Lightbench | 工具名 Lightbench 不译 |
| sign in | 登录 | |
| sign out | 退出登录 | |
| free / free for everyone | 免费 / 对所有人免费 | |
| open source | 开源 | |
| benchmark | 基准测试 | |
| what's new / release | 更新日志 / 版本发布 | whats-new 栏目 |
| tutorial | 教程 | |
| guide | 指南 | |
| reference | 参考 | |
| concept | 概念 | |
| Get started / start | 快速上手 / 上手 | |
| install | 安装 | |
| app | 应用 | raea 桌面应用 |
| desktop | 桌面版 | |
| team / teams | 团队 | |
| media | 媒体 | |
| Git repository | Git 仓库 | |
| hash | 哈希 | |
| real-time / realtime | 实时 | |
| render node | 渲染节点 | |
| caption | 字幕 | 画面内字幕 |
| narration | 旁白 | |

## 终检补充批次

（终检时发现分歧在此登记：术语 / 文件数 / 定稿译法）
