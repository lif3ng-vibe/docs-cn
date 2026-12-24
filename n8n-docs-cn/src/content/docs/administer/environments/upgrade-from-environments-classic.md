---
title: "从环境（Classic）升级"
description: "对比环境与环境（Classic）、迁移你的 n8n 实例，并在需要时切换回去。"
---


对比环境与环境（Classic）、迁移你的 n8n 实例，并在需要时切换回去。

环境改进并取代了早期的源码管理功能[环境（Classic）](/administer/use-source-control-and-environments/)。每个实例要么使用 Classic，要么使用环境；在环境处于预览阶段期间，你可以切换回 Classic。

:::note
**功能可用性**

环境在以下套餐可用：

* **n8n Cloud：**企业版
* **自托管：**企业版

环境自 n8n 2.47.0 起可用。本页对比环境与[环境（Classic）](/administer/use-source-control-and-environments/)（当前默认的源码管理功能）。
:::

:::note
**预览状态**

环境目前处于预览（Preview）阶段，未来版本可能发生变化。在为生产实例配置之前，请先在测试实例上试用。关于预览阶段的含义，参见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 对比 Classic 与环境

|                     | 环境（Classic）                                                                  | 环境                                                                                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 模型               | 实例向一个分支推送并从中拉取。                                       | 实例向一个环境晋升，并从另一个环境应用。两者可以使用各自的仓库和分支。                                                                                                                                               |
| Git 托管服务           | 任意 Git 托管服务，通过 SSH 或 HTTPS。                                                         | 任意 Git 托管服务，通过 Generic Git 接入，与 Classic 相同。GitLab 额外提供仓库和分支列表。                                                                                                                                                                    |
| 审查             | 在 Git 托管服务上手动进行。                                                               | n8n 中的晋升审查，带可视化差异，基于 n8n 在 GitLab 上发起的合并请求。                                                                                                                                                               |
| 选择变更   | 你选择要推送的内容。拉取会把所有内容带入。                                     | 两个方向都由你选择变更：用项目晋升或项目应用；或者用实例晋升或实例应用移动所有团队项目。                                                                                                         |
| 依赖项        | 你选择工作流、凭据和数据表。n8n 会添加标签和变量存根。   | n8n 会包含所选工作流用到的所有内容。自主选择依赖项已在计划中。                                                                                                                                                              |
| 变更落地前 | 在你确认后，拉取可能覆盖本地变更。                                     | 应用会先检查阻碍项，并要求你确认破坏性变更。                                                                                                                                                                                 |
| 凭据         | 不带取值的存根。                                                                   | 必须已存在于目标实例，否则你在应用过程中创建它们。                                                                                                                                                                                                   |
| 变量           | 不带取值的存根。你无法推送变量的取值，因此需要在每个实例上分别设置。 | 连同取值一起写入仓库。必须已存在于目标实例，否则你在应用过程中创建它们。                                                                                                                                                      |
| 谁可以使用      | 实例所有者和管理员。项目管理员可以推送。                                    | 整个实例：实例所有者和管理员。自 n8n 3.8.0 起，在其自己的项目里：项目管理员、编辑员，以及你授权的自定义项目角色。参见[晋升权限](/administer/environments/promotion-permissions/)。 |
| 个人项目   | 包含在内。                                                                               | 不包含。                                                                                                                                                                                                                                                |
| 自动化          | 公共 API 中的源码管理端点，以及 n8n CLI 中的拉取命令。          | 公共 API 中的晋升端点，以及 n8n CLI 中的晋升命令。                                                                                                                                                                                |

## 环境暂不支持的经典版功能

环境还没有覆盖环境（Classic）的全部能力。升级前请检查以下几点：

* **个人项目**：Classic 包含它们。环境只晋升团队项目。
* **自动发布**：Classic 可以在拉取时发布工作流。应用不会改变工作流的发布状态。自动发布已在计划中。
* **实例颜色**：Classic 允许为实例设置颜色。环境没有这个设置。
* **选择依赖项**：Classic 允许单独推送凭据和数据表。环境会包含所选工作流的每一个依赖项，你无法自行挑选依赖项。自主选择依赖项已在计划中。
* **跨项目移动**：Classic 的拉取会把工作流移动到 Git 中它所属的项目。项目晋升和项目应用无法在项目之间移动工作流或文件夹，因此请使用实例晋升加实例应用。参见[在项目之间移动工作流和文件夹](/administer/environments/known-limitations/#moving-workflows-and-folders-between-projects)。
* **工作流描述**：Classic 会同步它们。环境不会。
* **凭据设置**：Classic 会同步凭据是否与所有用户和项目共享，以及每个用户是否各自连接自己的账户。环境不会，因此请在目标实例上重新设置这些选项。

:::note
环境还有一些与 Classic 无关的限制。参见[已知限制](/administer/environments/known-limitations/)。
:::

## 从环境（Classic）迁移

Classic 与环境以不同的格式在 Git 中存储内容，因此应用无法读取 Classic 推送的内容。从技术上讲，环境可以与 Classic 内容共用一个仓库，但 n8n 建议使用一个新仓库或一个空分支。

请先在测试实例上试用。你的 Classic 配置会在后台保持连接，因此你可以切换回去。

开始之前：

1. 把调用公共 API Classic 端点的 CI 流水线切换到晋升端点。升级只改变 UI，那些端点仍会执行 Classic 的推送和拉取。n8n 计划在使用环境的实例上禁用它们。
2. 在每个实例上（例如开发和生产），进入**实例设置** > **环境**（会打开**环境（Classic）**），选择**升级**并确认。
3. 为 Production 环境创建一个新仓库或一个空分支。
4. 添加环境配置，参见[开发与生产](/administer/environments/plan-your-environments/#development-and-production)。分支为空时不要在生产上执行应用。

然后，用以下两种方式之一填充分支。

### 从开发开始

如果开发实例上没有你还没准备好带到生产的变更，请按照[你的第一次晋升](/administer/environments/first-promotion/#promote-and-apply)从第 3 步开始执行。

### 从生产开始

如果开发实例上有还没准备好上生产的变更，请改为从生产填充分支。这样分支会与生产一致，开发上的变更在就绪后再晋升过来。

![生产实例把整个实例晋升到它的 Git 分支一次，开发实例晋升变更，然后生产实例应用它们](/img/NzaWMucG5n-environments-migrate-from-classic.png)

1. 在生产上，添加一个指向相同仓库和分支的 Production 晋升环境配置，并执行一次[实例晋升](/administer/environments/promote-changes/#instance-promote)。然后把该晋升环境配置从生产上移除。
2. 从此以后，开发上的变更就绪时，用[项目晋升](/administer/environments/promote-changes/#project-promote)晋升它们。实例晋升会把还没就绪的变更也一并发送。
3. 在生产上[应用](/administer/environments/apply-changes/)这些变更。

无论哪种方式，Classic 的拉取都保留了源端的 ID，因此应用会就地更新生产上的内容。工作流保留其版本历史和执行记录，变量保留其取值，凭据保留其密钥。完成后，请[保护生产实例](/administer/environments/protect-a-production-instance/)。

## 切换回环境（Classic）

1. 进入**实例设置** > **环境**。
2. 选择**切换回去**，然后确认。

切换回去只影响当前实例。你可以随时再次升级。

## 相关资源

* [环境](/administer/environments/)
* [规划你的环境](/administer/environments/plan-your-environments/)
* [你的第一次晋升](/administer/environments/first-promotion/)
* [晋升变更](/administer/environments/promote-changes/)
* [应用变更](/administer/environments/apply-changes/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [晋升权限](/administer/environments/promotion-permissions/)
* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [已知限制](/administer/environments/known-limitations/)
* [环境（Classic）](/administer/use-source-control-and-environments/)
