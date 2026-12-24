---
title: "常见问题"
---


本文档列出 n8n（一个工作流自动化平台）中 Execute Command 节点的常见问题与疑问，包含问题描述及建议的解决方案。

以下是 [Execute Command 节点](/integrations/builtin/core-nodes/n8n-nodes-base-executecommand/)的一些常见错误与问题，以及排查或解决步骤。

## Command failed: \<command> /bin/sh: \<command>: not found <a id="command-failed-andltcommandandgt-binsh-andltcommandandgt-not-found"></a>

当 shell 环境找不到 **Command** 参数中的某个命令时，就会出现此错误。

要修复此错误，请检查以下几点：

* 检查 **Command** 参数中的命令及其参数是否有拼写错误。
* 检查该命令是否位于运行 n8n 的用户的 `PATH` 中。
* 如果你用 Docker 运行 n8n，请手动尝试运行该命令，确认它在容器内可用。如果容器中没有包含你的命令，你可能需要用一个包含该命令的[自定义镜像](https://docs.docker.com/build/building/base-images/)来扩展官方 n8n 镜像。
  * 如果 n8n 已在运行：

    ```sh
    # Find n8n's container ID, it will be the first column
    docker ps | grep n8n
    # Try to execute the command within the running container
    docker container exec <container_ID> <command_to_run>
    ```
  * 如果 n8n 未在运行：

    ```sh
    # Start up a new container that runs the command instead of n8n
    # Use the same image and tag that you use to run n8n normally
    docker run -it --rm --entrypoint /bin/sh n8nio/n8n -c <command_to_run>
    ```

## Error: stdout maxBuffer length exceeded <a id="error-stdout-maxbuffer-length-exceeded"></a>

当命令返回的输出超过 Execute Command 节点一次能处理的量时，就会发生此错误。

要避免此错误，请减少命令产生的输出。查看命令的手册页或文档，看是否有用于限制或过滤输出的选项（flag）。如果没有，你可能需要把输出通过管道传给另一个命令，以去掉不需要的信息。

## PowerShell 命令在换行处被截断

在 Windows 上，Execute Command 节点会把 **Command** 参数作为单个字符串传给系统 shell。如果命令包含换行符，shell 只执行第一行，忽略其余部分。

这是 Windows shell 的限制。底层的 `cmd.exe` 进程会把每个换行符都当作命令的结束。

要解决此问题，请把 PowerShell 命令写成单行。如果命令较复杂，用分号连接各语句：

```powershell
powershell -Command "Get-ChildItem C:\Data; Write-Output 'Done'"
```

对于较长的脚本，改为把脚本保存到文件，再用 `-File` 标志运行：

```powershell
powershell -File C:\Scripts\my-script.ps1
```
