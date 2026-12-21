# 选择协作者

选择一个工具与指令都契合你要做的工作的智能体。

默认的 **OpenWorker** 协作者（coworker）是研究、分析、文档以及其他日常工作的良好起点。专门的协作者则带来更聚焦的工作流。你无需为每个协作者单独安装应用。

<div class="app-screenshot screenshot-coworkers">

[![协作者（Coworkers）设置界面，其中并排显示了默认的 OpenWorker、Code 与安全类协作者。](images/coworkers.jpg)](images/coworkers.jpg)

</div>

*已安装并启用的协作者会出现在新建会话选择器中。截图展示的是本次安装的选择，并不意味着必须启用每一个协作者。*

## 查找并启用协作者

打开 **设置 → 协作者**（Settings → Coworkers）。阅读描述，并使用 **配置**（Configure）查看它的能力与推荐连接。启用你想让它可用的协作者，然后在开始 **新建会话**（New session）时选择它。

| 协作者 | 适用场景 |
|---|---|
| OpenWorker | 日常任务、研究、分析、脚本与交付物 |
| Code | 在代码仓库中工作，包括改动与验证 |
| Security Coworker | 调查应用代码与密钥相关的发现 |
| Dependency Audit Coworker | 审查存在漏洞的依赖与针对性升级 |
| Cloud Posture Coworker | 审查基础设施配置与云端暴露面 |

可用性因安装环境而异。已安装的专门角色可能需要先启用，才会出现在选择器中。内部或实验性角色不会自动包含在公开发布版本中。

## 为协作者提供合适的上下文

当角色需要工作文件夹时，请选择一个工作文件夹。只启用任务所需的已连接服务。推荐连接会说明它能解锁哪些内容；这并不表示同意对该服务执行每一项操作。

从一个明确的结果和一条清晰的边界开始：

```text
Compare the three proposals in this folder. Recommend one, explain the
trade-offs, and save a short decision brief. Don't contact the vendors.
```

对于 Code 与安全类工作，请写明仓库、预期结果以及如何验证改动。参见[编程协作者](coding.md)和[安全类协作者](security.md)。

## 委派与团队

一些协作者可以把工作委派给子智能体。在某个更大的任务中，你可能会看到被委派的活动或相关联的 worker 对话。具备团队能力的角色还可以通过看板（board）与人员配置工作流（staffing workflow）进行协调。

这些是所选协作者的能力，并非每个任务都必须用到。请审查任何团队提案，以及它为 worker 申请的访问权限。委派并不会让智能体的消息等同于你的审批。

## 安装你信任的协作者

**安装协作者**（Install a coworker）接受受支持的 GitHub、本地文件夹或 ZIP 来源。在启用之前，请检查该角色的指令、工具、技能以及其申请的连接。

协作者的指令会影响一个能够以你授予的权限行事的智能体。即使某个第三方角色的包里只有指令而没有可执行的插件代码，也应把它当作必须信任且理解的对象。

如果想复用指令而不新增角色，参见[技能与记忆](skills-memory.md)。
