import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Image from '@theme/IdealImage';

# UI - 自定义根路径

当你想让 LiteLLM 跑在自定义的基础 URL 路径下（例如 `https://localhost:4000/api/v1`）时，可以使用本功能。

<SinceVersion v="1.72.3" />

代理会在启动时重写 UI 文件以使用自定义路径，因此 UI 目录必须可写。在 v1.111.0 之前，`litellm-non_root` 镜像默认使用 `/var/lib/litellm/ui`，标准镜像则使用其打包内置的 UI 目录。v1.111.0 的整合把可写 UI 的默认位置统一到了[标准镜像](./docker_quick_start.md#non-root-docker-image)。如果根文件系统是只读的，请把 `LITELLM_UI_PATH` 指向一个可写的卷（例如 Kubernetes 的 `emptyDir`），否则代理会记录 `Cannot apply server_root_path replacements` 日志，且 UI 资源无法在自定义路径下加载。

## 用法

### 1. 在 .env 中设置 `SERVER_ROOT_PATH`

在你的 .env 中设置 `SERVER_ROOT_PATH`，它会被用作服务器的根路径。

```
export SERVER_ROOT_PATH="/api/v1"
```

### 2. 运行代理

```shell
litellm proxy --config /path/to/config.yaml
```

启动代理后，可以通过 `http://0.0.0.0:4000/api/v1/` 访问（因为我们设置了 `SERVER_ROOT_PATH="/api/v1"`）。

### 3. 验证已运行在正确的路径上

<Image img={require('../../img/custom_root_path.png')} />

**就这么简单**，在自定义根路径上运行代理所需的步骤就是这些。


## 演示

[这里有一段演示视频](https://drive.google.com/file/d/1zqAxI0lmzNp7IJH1dxlLuKqX2xi3F_R3/view?usp=sharing)，展示了如何在自定义根路径上运行代理。
