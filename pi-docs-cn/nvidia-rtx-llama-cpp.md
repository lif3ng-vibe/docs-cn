---
title: "在 NVIDIA RTX 上运行本地模型"
---

[NVIDIA Local AI Inference Recipes](https://nvidia.github.io/local-ai-inference-recipes/index.html) 提供针对特定 NVIDIA 硬件与模型调优的 llama.cpp 设置。每个配方（recipe）给出一条单模型的 `llama-server` 命令。Pi 配合的是 llama.cpp 路由器，它可以同时服务和管理多个模型，因此本指南会把配方命令转换为路由器预设（preset），并用 `llama serve` 启动它。`llama serve` 接受与 `llama-server` 相同的选项。

以下示例使用 Windows PowerShell。Pi 的完整路由器与模型管理参考，参见[使用 llama.cpp 的本地模型](llama-cpp.md)。

## 开始之前

1. 打开[配方目录](https://nvidia.github.io/local-ai-inference-recipes/index.html)，选择你的硬件、操作系统与模型，然后选择 **llama.cpp**。检查前提条件与内存要求。保留配方的启动命令，供下文转换使用。
2. 按照配方的安装说明安装 llama.cpp。配方的设置取决于其构建版本，例如 CUDA 支持或投机解码（speculative decoding）选项。
3. 运行 `llama serve --help`，确认输出中列有 `--models-preset`。如果该构建中没有 `llama` 程序或缺少该选项，它就无法把配方作为路由器预设加载。请使用仍满足配方要求的较新构建。
4. 按照[快速上手](quickstart.md)安装 Pi。在原生 Windows 上，另参见[在 Windows 上运行 Pi](windows.md)。

## 把配方转换为预设

预设列出一个或多个模型的设置。每个节名都会成为 Pi 中显示的模型 ID。把预设保存在 llama.cpp 文件夹中，或在启动路由器时传入其完整路径。

把配方命令中的每个选项转换为一条预设行：

- 去掉前导短横线：`--ctx-size 65536` 变为 `ctx-size = 65536`。
- 不带值的选项写作 `true`：`--jinja` 变为 `jinja = true`。
- 去掉值周围的引号与 PowerShell 续行反引号。
- 省略 `--host` 与 `--port`，它们属于路由器命令行。
- 加上 `load-on-startup = true`，让路由器在启动时加载该模型。
- 把模型文件相关的短选项替换为对应的长预设键：

| 配方选项 | 预设键 |
|---|---|
| `-hf` | `hf-repo` |
| `-hff` | `hf-file` |
| `-hfrd` | `hf-repo-draft` |
| `--spec-draft-model` | `spec-draft-model` |

例如，这条配方命令：

```powershell
llama-server.exe -hf "unsloth/Qwen3.8-27B-GGUF" `
  -hff "Qwen3.8-27B-UD-Q4_K_M.gguf" `
  -hfrd "z-lab/Qwen3.8-27B-DFlash2-GGUF" `
  --spec-draft-model "Qwen3.8-27B-DFlash2-Q4_K_M.gguf" `
  --no-mmproj `
  --host 127.0.0.1 `
  --port 9931 `
  --batch-size 4096 `
  --ubatch-size 1024 `
  --ctx-size 65536 `
  --parallel 1 `
  -ngl 999 `
  --jinja `
  --chat-template-kwargs '{"preserve_thinking":true}' `
  --spec-type draft-dflash `
  --spec-draft-n-max 7 `
  --spec-draft-backend-sampling
```

可转换为 `qwen3.8-27b.ini`：

```ini
version = 1

[qwen3.8-27b]
load-on-startup = true
hf-repo = unsloth/Qwen3.8-27B-GGUF
hf-file = Qwen3.8-27B-UD-Q4_K_M.gguf
hf-repo-draft = z-lab/Qwen3.8-27B-DFlash2-GGUF
spec-draft-model = Qwen3.8-27B-DFlash2-Q4_K_M.gguf
no-mmproj = true
batch-size = 4096
ubatch-size = 1024
ctx-size = 65536
parallel = 1
ngl = 999
jinja = true
chat-template-kwargs = {"preserve_thinking":true}
spec-type = draft-dflash
spec-draft-n-max = 7
spec-draft-backend-sampling = true
```

## 启动路由器

在 llama.cpp 文件夹中打开 PowerShell 并运行：

```powershell
.\llama.exe serve --models-preset qwen3.8-27b.ini --host 127.0.0.1
```

如果配方需要 Hugging Face token，请在启动路由器之前于同一个 PowerShell 窗口中设置 `$env:HF_TOKEN`。首次启动时，路由器会下载模型文件。

使用[路由器健康检查](llama-cpp.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)确认服务器已就绪。在 Windows PowerShell 中，请使用 `curl.exe` 而不是 `curl`，后者在 PowerShell 中被映射为另一个命令。当 `/models` 列出状态为 `loaded` 的 `qwen3.8-27b` 时，模型即已就绪。

## 在 Pi 中使用该模型

按照[配置 Pi](llama-cpp.md#%E9%85%8D%E7%BD%AE-pi) 操作并连接到 `http://127.0.0.1:9931`。预设节名即模型 ID，因此本例中在 `/model` 里选择 `qwen3.8-27b`。

NVIDIA 配方的内存设置假设只有所选模型在使用 GPU。如果 `/llama` 显示还有其他已加载的模型，请先卸载它们，再使用配方模型。
