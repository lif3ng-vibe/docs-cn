# 开发

安装前提条件：

- [Go](https://go.dev/doc/install)
- [CMake](https://cmake.org/download/) 3.24 或更新版本
- C/C++ 编译器：macOS 上使用 Clang，Windows 上使用 Visual Studio 2022 C++ 工具，Linux 上使用 GCC/Clang
- 建议将 [Ninja](https://github.com/ninja-build/ninja/releases) 加入 `PATH`，尤其是在 Windows 上

若要针对已有的原生载荷（native payload）进行纯 Go 迭代，在仓库根目录运行 Ollama：

```shell
go run . serve
```

> [!NOTE]
> Ollama 包含使用 CGO 编译的原生代码。这些数据结构会不时发生变化，CGO 可能因此失去同步，导致意外崩溃。可以先运行 `go clean -cache` 来强制完整构建原生代码。

## 原生构建方式

刚完成代码检出时，或修改原生代码之后，请在仓库根目录构建。在 macOS arm64 上，此方式构建 Metal 推理；在其他所有平台上，此方式构建仅 CPU 推理。它会在仓库根目录生成 Go 二进制文件，并把原生运行时载荷安装到 `build/lib/ollama` 下。

```shell
cmake -B build .
cmake --build build --parallel 8
./ollama serve
```

如需安装到标准的安装前缀目录结构：

```shell
cmake --install build --prefix /path/to/install
```

在除 macOS arm64 之外的所有平台上，如需构建 GPU 后端，请显式选择后端：

```shell
cmake -B build . -DOLLAMA_LLAMA_BACKENDS="cuda_v13;vulkan"
cmake --build build --parallel 8
```

支持的后端取值为 `cuda_v12`、`cuda_v13`、`rocm_v7_1`、`rocm_v7_2`、`vulkan` 和 `cuda_jetpack6`。

使用标准 CMake 架构覆盖项，将 GPU 构建范围收窄到本地硬件：

```shell
# CUDA
cmake -B build . -DOLLAMA_LLAMA_BACKENDS=cuda_v13 -DCMAKE_CUDA_ARCHITECTURES=native

# ROCm / HIP
cmake -B build . -DOLLAMA_LLAMA_BACKENDS=rocm_v7_2 -DCMAKE_HIP_ARCHITECTURES=gfx1100
```

你可以在 configure 阶段设置 `GGML_*` 值来调整 GGML 构建选项。例如，为本地调试禁用 CUDA flash attention 内核：

```shell
cmake -B build . -DOLLAMA_LLAMA_BACKENDS=cuda_v12 -DGGML_CUDA_FA=OFF
```

## macOS（Apple Silicon）

额外前提条件：

MLX Metal 需要 Metal 工具链。请先安装 [Xcode](https://developer.apple.com/xcode/)，然后运行：

```shell
xcodebuild -downloadComponent MetalToolchain
```

## Windows

额外前提条件：

- [Visual Studio 2022](https://visualstudio.microsoft.com/downloads/)，包含使用 C++ 的桌面开发（Native Desktop）工作负载
- （可选）AMD GPU 支持
    - [ROCm](https://rocm.docs.amd.com/en/latest/)
- （可选）NVIDIA GPU 支持
    - [CUDA SDK](https://developer.nvidia.com/cuda-downloads?target_os=Windows&target_arch=x86_64&target_type=exe_network)
- （可选）Vulkan GPU 支持
    - [Vulkan SDK](https://vulkan.lunarg.com/sdk/home)——适用于 AMD/Intel GPU
- （可选）MLX 引擎支持
    - [CUDA 13+ SDK](https://developer.nvidia.com/cuda-downloads)
    - [cuDNN 9+](https://developer.nvidia.com/cudnn)

如需使用 Ninja 构建，请在 Developer PowerShell/Command Prompt 或其他可以使用 Visual Studio 编译器的 shell 中运行 CMake。

> 为 Vulkan 构建需要设置 VULKAN_SDK 环境变量：
> 
> PowerShell
> ```powershell
> $env:VULKAN_SDK="C:\VulkanSDK\<version>"
> ```
> CMD
> ```cmd
> set VULKAN_SDK=C:\VulkanSDK\<version>
> ```

## Windows（ARM）

Windows ARM 目前不支持额外的加速库。

## Linux

额外前提条件：

- （可选）AMD GPU 支持
    - [ROCm](https://rocm.docs.amd.com/projects/install-on-linux/en/latest/install/quick-start.html)
- （可选）NVIDIA GPU 支持
    - [CUDA SDK](https://developer.nvidia.com/cuda-downloads)
- （可选）Vulkan GPU 支持
    - [Vulkan SDK](https://vulkan.lunarg.com/sdk/home)——适用于 AMD/Intel GPU
    - 也可通过包管理器安装：`sudo apt install vulkan-sdk`（Ubuntu/Debian）或 `sudo dnf install vulkan-sdk`（Fedora/CentOS）
- （可选）MLX 引擎支持
    - [CUDA 13+ SDK](https://developer.nvidia.com/cuda-downloads)
    - [cuDNN 9+](https://developer.nvidia.com/cudnn)
    - OpenBLAS/LAPACK：`sudo apt install libopenblas-dev liblapack-dev liblapacke-dev`（Ubuntu/Debian）
> [!IMPORTANT]
> 运行 CMake 之前，请确保这些前提条件都已在 `PATH` 中。

## MLX 引擎（可选）

MLX 引擎用于运行基于 safetensor 的模型。在 macOS arm64 上，MLX 默认启用；在其他平台上，MLX 后端通过 `OLLAMA_MLX_BACKENDS` 选择。

### CUDA

需要 CUDA 13+ 以及 [cuDNN](https://developer.nvidia.com/cudnn) 9+。

```shell
cmake -B build . -DOLLAMA_MLX_BACKENDS=cuda_v13
cmake --build build --parallel 8
```

### 本地 MLX 源码覆盖

如需针对本地检出的 MLX 和/或 MLX-C 代码进行构建（在开发时很有用），请在运行 CMake 之前设置环境变量：

```shell
export OLLAMA_MLX_SOURCE=/path/to/mlx
export OLLAMA_MLX_C_SOURCE=/path/to/mlx-c
```

在 macOS arm64 上：

```shell
OLLAMA_MLX_SOURCE=../mlx OLLAMA_MLX_C_SOURCE=../mlx-c cmake -B build .
cmake --build build --parallel 8
```

对于 CUDA：

```powershell
$env:OLLAMA_MLX_SOURCE="../mlx"
$env:OLLAMA_MLX_C_SOURCE="../mlx-c"
cmake -B build . -DOLLAMA_MLX_BACKENDS=cuda_v13
cmake --build build --parallel 8
```

## Docker

```shell
docker build .
```

### ROCm

```shell
docker build --build-arg FLAVOR=rocm .
```

## 运行测试

运行测试请使用 `go test`：

```shell
go test ./...
```

## 库检测

Ollama 会在已安装布局和本地开发布局中查找原生辅助二进制文件与加速库：

* `../lib/ollama`：标准安装，`ollama` 位于 `bin/` 下
* `./lib/ollama`：Windows 发布风格的载荷以及本地 dist 输出
* `.`：macOS 发布产物，辅助程序与 `ollama` 放在同一目录
* `build/lib/ollama` 和 `dist/<platform>/lib/ollama`：本地开发构建

如果找不到这些库，Ollama 将无法附带任何加速库运行。
