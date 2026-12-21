# 与编程协作者协作

让 Code 探索仓库、实现改动，并展示改动是如何通过验证的。

在 **Settings → Coworkers** 中启用 **Code**，然后在新会话中选择它。选择仓库文件夹和一个支持工具调用的模型。先从 **请求批准**（Ask for approval）模式开始，这样你在熟悉工作流的过程中就能审查命令和编辑。

## 从范围可控的改动开始

告诉 Code 需要改动什么，以及什么样的结果才算成功：

```text
In this repository, add validation for an empty display name. Follow
the existing patterns and add a regression test. Run the relevant
tests, then explain the changed files and any remaining failures.
Don't push, open a pull request or deploy anything.
```

对于更大的需求，可以让它先检视项目并提出方案，再动手改动。一个良好的任务应包含你想要的行为、约束条件、验证方式，以及是否授权发布。

## 跟进工作进展

查看工具活动，了解文件改动、搜索、命令与测试结果。依赖可能需要在运行会话的机器上安装。命令成功退出本身并不能证明应用行为正确；在合适的时候，可以要求进行有针对性的测试或提供预览。

如果协作者进行了委派，请查看相关 worker 对话以及 lead 的最终验证。多个 worker 共享一台机器时，仍然需要协调好各自的目录、分支和服务器端口。

## 弄清正在编辑的是哪个检出目录

在任务开始前后都检查一下分支和工作目录。当前版本的 Code 工作流支持每个任务使用一个分支和一个 Git worktree。当你的构建版本在 Settings 中提供 **Feature worktrees** 选项时，可以配置它们的位置、分支前缀和 setup 命令。较旧的构建版本可能直接使用你提供的检出目录；请确认实际路径，而不要默认存在 worktree 隔离。

worktree 是一个独立的检出目录，并不是安全沙盒。它可能与主仓库共享 Git 元数据。当你需要限制执行时，请使用[沙盒](sandbox.md)。

## 发布前先做审查

索要 diff、测试结果以及尚未完成的工作。本地的编辑或提交并不等于已推送的分支。打开 PR 这类 GitHub 操作需要已配置的连接器（connector）或以适当方式共享的命令行登录，还需要对目标仓库的授权。

不要把访问令牌（access token）粘贴到对话中。如果命令需要在沙盒内登录，请阅读[原生沙盒凭据共享](native-sandbox.md#刻意共享登录凭据)。GitHub 连接器与沙盒内的 `git` 或 `gh` 走的是不同的执行路径。

## 在远程仓库上工作

如果会话运行在另一台机器上，仓库和依赖必须存在于那台机器上。你笔记本电脑上的路径并不指向 VM 上的同一批文件。先选择机器，再选择其上的文件夹。参见[选择工作运行的位置](run-location.md)。
