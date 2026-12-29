---
title: 让模型价格保持最新
description: 让 LiteLLM 模型价格保持最新的推荐配置：定时重载成本映射表、订阅变更源、校验来源，以及为价格表尚未收录的价格设置覆盖项。
keywords: [up to date prices, model prices, reload price data, model cost map, pricing updates, sync models github, auto sync new models, day-0 models, custom model cost map, air-gapped, LITELLM_MODEL_COST_MAP_URL]
---

# 让模型价格保持最新

{/* keep-version-note */}

LiteLLM 依据[模型成本映射表](./model_cost_map)为每个请求计价。这张表维护在 GitHub 上，提供商发布新模型或调整费率时都会更新。代理只能感知它上次加载的那份副本，因此长期运行的代理若不重载，就会按旧价格计费。本页给出推荐配置方案，并指向深入讲解各环节的页面。

## 推荐配置方案

把成本映射表的来源保持在默认值，安排一次周期性重载，为你使用的模型订阅变更源（change feed），并用按部署覆盖的方式修正个别价格，而不是分叉这张表。大多数部署除此之外什么都不需要。

默认来源在启动时就能给你最新价格：每个 LiteLLM 进程启动时都会从 BerriAI/litellm 的 `main` 分支拉取 `model_prices_and_context_window.json`，只有当拉取失败或校验不通过时才使用随安装包附带的副本。因此要拿到新价格并不需要升级 LiteLLM。默认行为做不到的是刷新一个正在运行的代理，所以安排一次周期性重载即可：

```bash
curl -X POST "http://localhost:4000/schedule/model_cost_map_reload?hours=6" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

重载计划存储在代理数据库中，因此重启后仍然生效，并作用于所有副本。六小时是一个合理的间隔；更短的间隔每次重载也只是多一个小小的 HTTP 请求。要立即拉取变更（例如在提供商公布价格后马上操作），可以调用 `POST /reload/model_cost_map`，或在管理界面（Admin UI）的 **Models + Endpoints** 下的 **Price Data Reload** 标签页中操作，管理员也可以在那里设置或取消重载计划。同一次重载还会带入代理启动之后发布的模型的上下文窗口和能力信息，因此 day-0 模型无需重启即可使用。

失败的重载会让已加载的表保持原样，并在下一个周期重试，因此 GitHub 故障不会把正在运行的代理退回更旧的价格。只有启动时的拉取才会回退到内置副本。

### 重载端点

以下所有端点都需要管理员角色或主密钥（master key）。`POST` 和 `DELETE` 端点还要求已连接代理数据库，否则返回 HTTP `500`；没有数据库的代理只有在重启时才能拿到新的表。两个 `GET` 端点无需数据库即可工作。

| 端点 | 方法 | 说明 |
|----------|--------|-------------|
| `/reload/model_cost_map` | POST | 立即重载 |
| `/schedule/model_cost_map_reload?hours={hours}` | POST | 设置周期性重载计划 |
| `/schedule/model_cost_map_reload` | DELETE | 取消重载计划 |
| `/schedule/model_cost_map_reload/status` | GET | 是否已设置计划，以及上次运行时间 |
| `/model/cost_map/source` | GET | 已加载的表来自哪里、是哪个修订版本 |

有两个环境变量作用于启动拉取和每一次重载。`LITELLM_MODEL_COST_MAP_URL` 更改代理拉取的文件，`LITELLM_LOCAL_MODEL_COST_MAP=True` 则禁用远程拉取，始终使用内置副本。两者都在[当价格表中没有你需要的价格时](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#when-the-map-does-not-have-the-price-you-need)有说明。

## 检查代理正在使用的价格

`GET /model/cost_map/source` 会报告已加载的表来自哪里、何时加载，以及它是该文件的哪个修订版本：

```bash
curl -s http://localhost:4000/model/cost_map/source \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

```json
{
  "source": "remote",
  "url": "https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json",
  "is_env_forced": false,
  "fallback_reason": null,
  "loaded_at": "2026-12-17T02:49:04.839070+00:00",
  "source_revision": "cb22c37d65d65a746182c1d134b9ba839525e75d",
  "etag": "W/\"a503143305cc2696996c88dbbd3fbfad726249765682b966ef3b41b8a6b62f65\"",
  "model_count": 7586
}
```

当 `source` 不是 `remote`，或者 `fallback_reason` 有值时，就应当告警：两者都意味着代理以内置副本启动，其价格和已安装版本一样旧。通过负载均衡器多次调用该端点，确认每个副本报告的 `source_revision` 一致。`GET /schedule/model_cost_map_reload/status` 显示是否设置了计划以及上次运行时间，管理界面则在 **Models + Endpoints** 下的 **Price Data Reload** 标签页展示相同的值。要查看 LiteLLM 为某个部署持有的价格，调用 `GET /model/info` 并查看其 `model_info` 中的 `input_cost_per_token` 和 `output_cost_per_token`。

### 将已加载的修订版本与 `main` 比较

`source_revision` 是代理所解析字节对应的 git blob id，与在 litellm 代码库中执行 `git rev-parse <commit>:model_prices_and_context_window.json` 输出的 id 相同。`POST /reload/model_cost_map` 和 `GET /schedule/model_cost_map_reload/status` 也会返回它。报告相同值的两个代理所服务的表在字节上完全一致，无论各自从哪个 URL 拉取。

要把某个代理与 `main` 对比，运行 `git rev-parse origin/main:model_prices_and_context_window.json`；若结果一致，说明代理正在使用当前文件。如果没有本地代码库，`gh api 'repos/BerriAI/litellm/contents/model_prices_and_context_window.json?ref=main' --jq .sha` 会输出 `main` 当前提供的 id。要查看 `main` 是在什么时候合入代理正在使用的那个修订版本的，运行 `git log --first-parent --find-object=<source_revision> --format='%h %cs %s' origin/main -- model_prices_and_context_window.json`。较早的一行是引入它的合并提交，较新的一行（如果存在）是替换它的合并提交。`--first-parent` 很关键，因为大多数修订版本都是通过来自 `litellm_internal_staging` 的合并进入 `main` 的，而普通的 `git log` 会漏掉这些。

`etag` 是本次拉取时 GitHub 返回的值。当表来自内置副本时它为 `null`，此时 `source_revision` 就是内置文件的 id。JSON 文件本身没有嵌入任何标记，因此没有 `_metadata` 条目，也没有 `generated_at`。

## 获取价格变动通知

重载只是应用变更，并不会告诉你变更发生了。[models.litellm.ai](https://models.litellm.ai/) 发布新模型、价格变动和弃用信息的 RSS 源，可以按你使用的提供商和模型过滤，并投递到 Slack 频道或任何 RSS 阅读器。把负责预算的频道订阅上，这样你路由到的模型一旦涨价，当天就能看到。参见[订阅模型与价格更新](./model_updates_feed)。

## 当价格表中没有你需要的价格时

价格表可能缺少今天刚发布的模型，可能滞后于提供商的调价，也可能对你根本不适用——因为你谈定了协议价。选择能覆盖该场景的最小修复方案。

| 场景 | 处理方式 | 详情 |
|---|---|---|
| 一个或少数几个部署需要不同的价格（协议价、区域变体、模型尚未收录） | 在 `model_info` 或 `litellm_params` 中为该部署设置价格 | [自定义 LLM 定价](./custom_pricing) |
| Azure 或其他部署名无法标识底层模型 | 设置 `base_model`，让该部署使用该模型在价格表中的条目并持续获得其更新 | [自定义 LLM 定价](./custom_pricing#%E8%AE%BE%E7%BD%AE-base_model-%E4%BB%A5%E8%BF%BD%E8%B8%AA%E6%88%90%E6%9C%AC%E4%BE%8B%E5%A6%82-azure-%E9%83%A8%E7%BD%B2) |
| 不经代理直接使用 SDK | 启动时调用 `litellm.register_model()` | [Token 用量与成本](../completion/token_usage#9-register_model) |
| 代理无法访问 GitHub | 把上游文件镜像到它能访问的 URL、S3 或 GCS 位置，并设置 `LITELLM_MODEL_COST_MAP_URL` | [物理隔离与出站受限的部署](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#air-gapped-and-egress-restricted-deployments) |
| 修正覆盖的模型太多，按部署配置已无法维护 | 自托管一份完整的价格表副本 | [自托管价格表](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#serve-your-own-cost-map) |

按部署设置价格是默认推荐做法：它能在每一次重载和上游更新后保留下来，而且无需自建托管。请注意，被覆盖的部署在你设置的字段上不再跟随上游变化，因此提供商调价时应复查这些覆盖项。把覆盖项当作该部署完整的费率表：只要部署设置了任何自定义价格，就只按你设置的字段计费，被遗漏的长上下文档位键（例如 `input_cost_per_token_above_272k_tokens`）不会从价格表补齐，超过该阈值的请求会按你的基础费率计费。当多个来源同时作用于一个请求时，[自定义 LLM 定价](./custom_pricing)解释了部署价格、提供商上报的成本和价格表之间如何取舍。

自定义价格表会替换整个定价数据库。从那一刻起，价格只有在你更新自己的副本时才会变化，因此要自动化定期从上游同步，并监控 `/model/cost_map/source`——启动时对你的 URL 拉取失败会静默地把代理切回内置副本，丢掉你的修正。设置 `LITELLM_LOCAL_MODEL_COST_MAP=True` 更进一步，彻底禁用远程拉取：价格只随 LiteLLM 升级而变化。只建议完全物理隔离的部署使用，并按固定节奏升级。

如果上游价格本身有误或缺失，也应在源头修复，以便日后移除覆盖。按照[添加模型价格与上下文窗口](../provider_registration/add_model_pricing)的说明，向 [`model_prices_and_context_window.json`](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json) 提交拉取请求，并附上提供商定价页的链接。一旦合入 `main`，所有使用默认来源的代理都会在下一次重载时拿到它。

## 物理隔离与出站受限的部署

价格表位于 LiteLLM 仓库中的 [model_prices_and_context_window.json](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)，我们会随新模型和新价格例行更新它。代理会在启动时、`POST /reload/model_cost_map` 时以及已设置重载计划的触发时点（例如 `POST /schedule/model_cost_map_reload?hours=6`，参见[推荐配置方案](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#the-recommended-setup)）从 `raw.githubusercontent.com` 下载它。在物理隔离的部署中该下载会失败，LiteLLM 会回退到随你安装版本附带的表。这份副本冻结在发布时刻，因此之后发布的模型不会出现在提供商列表和管理界面的模型选择器中，对它们的请求按 $0 计价。

客户通常用以下三种方式之一处理。最简单的是在出站规则中放行 `https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json`，让下载成功，然后开启重载计划，这样新模型无需重启即可出现。如果不允许任何出站访问，就按计划把文件从我们的仓库镜像到内部仓库或存储桶，并把 `LITELLM_MODEL_COST_MAP_URL` 指向镜像（做法见[自托管价格表](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#serve-your-own-cost-map)），或者随代理附带一份经过审核的副本，并用 [`file://` URL](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#reading-the-map-from-a-local-file) 把该变量指向它。如果你只关心少数几个模型，可以订阅 [models.litellm.ai/changelog](https://models.litellm.ai/changelog) 的 RSS 源（源地址是 `https://models.litellm.ai/changelog.xml`，`?providers=` 和 `?models=` 可以缩小范围），在你使用的模型被收录或调价时更新镜像或[按部署定价](./custom_pricing)。

无论选择哪种方式，首次部署后都应检查 `GET /model/cost_map/source`。当代理仍在使用内置副本时，它会报告 `source: "local"` 和一个 `fallback_reason`。要刻意跳过下载、直接使用内置副本，可以设置 `LITELLM_LOCAL_MODEL_COST_MAP=True` 或开启[离线模式](./outbound_requests)。

## 自托管价格表

用以下方式让代理指向你自己的价格表副本：

```bash
export LITELLM_MODEL_COST_MAP_URL="https://your-host.example.com/model_prices.json"
# or read it straight from a private S3 bucket
export LITELLM_MODEL_COST_MAP_URL="s3://my-bucket/prices/model_prices.json"
# or from a private Google Cloud Storage bucket
export LITELLM_MODEL_COST_MAP_URL="gs://my-bucket/prices/model_prices.json"
# or from a file on the proxy's own host
export LITELLM_MODEL_COST_MAP_URL="file:///etc/litellm/model_prices.json"
```

代理会在启动时以 5 秒超时拉取该表，因此这个变量必须在代理启动前就设置在它的环境中（`.env` 文件、`docker run -e` 或 Kubernetes 的 `env:` 块）；在 `config.yaml` 的 `environment_variables` 下设置就太晚了。URL 可以是 HTTP(S)、`s3://`、`gs://` 或 `file://` <SinceVersion v="1.117.0" />。如果要完全离线运行，可设置 `LITELLM_LOCAL_MODEL_COST_MAP=True`，它会跳过拉取并使用随包附带的备份表（`litellm/model_prices_and_context_window_backup.json`），你可以在自己的镜像中覆盖这个文件。

### 从 S3 读取价格表

使用 `s3://bucket/key` 形式的 URL 时，代理会在启动时、`POST /reload/model_cost_map` 时以及计划重载时通过 boto3 的 `get_object` 读取对象。这需要包含 [PR #46972](https://github.com/BerriAI/litellm/pull/46972) 的 LiteLLM 版本。

LiteLLM 自身没有针对这些凭据的配置项。boto3 会按标准 AWS 方式在代理进程中查找凭据：Pod 或实例的 IAM 角色（EKS IRSA、ECS 任务角色、EC2 实例角色）、`AWS_ACCESS_KEY_ID` 和 `AWS_SECRET_ACCESS_KEY`（临时密钥还需 `AWS_SESSION_TOKEN`），或者 `AWS_PROFILE` 加挂载的 AWS 配置文件。`config.yaml` 中的 AWS 凭据（包括 Bedrock 的 `aws_access_key_id` 和 `aws_role_name` 参数）不会被使用，因为表的拉取发生在配置加载之前。可设置 `AWS_REGION_NAME` 来固定存储桶所在区域；该项可选。

该身份需要对对象拥有 `s3:GetObject` 权限：

```json
{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::my-bucket/prices/model_prices.json"
}
```

如果存储桶属于另一个 AWS 账户，桶策略还必须允许代理的角色作为主体。如果对象使用客户管理的 KMS 密钥加密，该角色还需要对该密钥拥有 `kms:Decrypt` 权限。不支持 MinIO 等 S3 兼容端点。

S3 错误不会重试。启动时若凭据缺失、出现 `AccessDenied` 或 `NoSuchKey`，会回退到内置表并在 `fallback_reason` 中记录错误（例如 `Remote fetch failed: S3 NoCredentialsError fetching s3://my-bucket/prices/model_prices.json: Unable to locate credentials`）；重载则保持当前表不变，因此首次部署后应按[检查代理正在使用的价格](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#check-which-prices-a-proxy-is-running)所述检查 `/model/cost_map/source`。

### 从 Google Cloud Storage 读取价格表

使用 `gs://bucket/object` 形式的 URL 时，代理会在启动时、`POST /reload/model_cost_map` 时以及计划重载时通过 Cloud Storage JSON API 读取对象。这需要包含 [PR #51108](https://github.com/BerriAI/litellm/pull/51108) 的 LiteLLM 版本。

代理使用 Google 应用默认凭据（application default credentials）认证，按以下顺序在代理进程中查找：`GOOGLE_APPLICATION_CREDENTIALS` 指定的服务账号密钥文件、gcloud 应用默认凭据文件，然后是 GKE Pod 或 GCE 实例的元数据服务器（GKE Workload Identity，或实例附带的服务账号）。与 S3 路径一样，它不会从 `config.yaml` 读取 Vertex 或 GCS 日志凭据，也不读取 `GCS_PATH_SERVICE_ACCOUNT`。该身份需要对对象拥有 `storage.objects.get` 权限，例如在存储桶上授予 Storage Object Viewer 角色（`roles/storage.objectViewer`）。

HTTP 429 和 5xx 响应会重试，获取访问令牌失败也会重试，因为新启动的 GKE Pod 的元数据服务器在最初几秒可能拒绝请求。启动时，代理会在后台重试期间先提供内置表，然后安装存储桶中的表。401、403 或 404 不会重试；启动时回退到内置表并在 `fallback_reason` 中记录状态（例如 `Remote fetch failed: HTTP 403 from gs://my-bucket/prices/model_prices.json`），重载则保持当前表不变。

设置 `STORAGE_EMULATOR_HOST` 后，拉取会指向该模拟器而非 `storage.googleapis.com`，且不发送凭据，与 Google 自家存储客户端的行为一致。不带协议的值（如 `localhost:4443`）会被读作 `http://localhost:4443`。对象名在第一个 `?` 或 `#` 处截断，因此包含这两个字符的对象名，以及 gsutil 的 `#generation` 后缀，均不受支持。

### 从本地文件读取价格表

<SinceVersion v="1.117.0" />

`file://` URL 会从代理自己的文件系统读取价格表，因此物理隔离的代理完全不需要网络访问，就能使用一份经过审核的副本。路径必须是绝对路径（例如 `file:///etc/litellm/model_prices.json`）。`file://localhost/etc/litellm/model_prices.json` 这种形式也可以工作，路径中的 `%20` 会被读作空格。相对路径（例如 `file:model_prices.json`）以及指向其他主机的 URL 都会被拒绝。

LiteLLM 会在代理处理第一个请求之前读取该文件（而不是像远程 URL 那样放在后台读取）。每个 uvicorn worker 在启动时最多等待 1 秒，超时仍未读到文件就会先提供服务自带的表。`POST /reload/model_cost_map`、计划重载以及 Rust 网关则会等待完整的 5 秒拉取超时。每次重载都会重新读取该文件，因此你可以就地编辑它，然后触发一次重载即可在不重启的情况下更改价格。

该文件会经过与下载的表相同的校验（参见[从完整的上游文件出发](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#start-from-the-full-upstream-file)），任何超过 100 MiB 的文件都会被拒绝。文件缺失、不可读或被拒绝时，代理在启动时会停留在内置表上（重载之后则停留在当前表），`GET /model/cost_map/source` 会在 `fallback_reason` 中给出原因。文件加载成功后，同一端点会报告 `"source": "remote"`，并附上 `file://` URL 以及该文件的 git blob id 作为 `source_revision`。

URL 要设置在代理的进程环境中。保存在 `config.yaml` 的 `environment_variables` 下或数据库中的 `file://` URL 会被忽略，因此仅有管理界面或配置 API 的访问权限，并不能把代理指向其所在主机上的某个文件。[离线模式](./outbound_requests)仍会读取 `file://` URL，因为它不需要任何网络；而 `LITELLM_LOCAL_MODEL_COST_MAP=True` 仍然优先，会提供内置副本。`litellm.register_model()` 同样接受 `file://` URL（包括离线模式下）。

### 从完整的上游文件出发

构建自定义表时，务必以完整的 [model_prices_and_context_window.json](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json) 为底本分叉，并在其中编辑你的修正。只包含你自己模型的小文件会被拒绝：拉取到的表必须至少包含 50 个模型条目，且条目数至少达到内置备份的一半，否则 LiteLLM 会丢弃它。如果你接受损坏的表通过校验的风险，这两个阈值可通过 `MODEL_COST_MAP_MIN_MODEL_COUNT` 和 `MODEL_COST_MAP_MAX_SHRINK_RATIO` 调整。

### 当你的价格表拉取失败时

如果启动时拉取失败、超时或文件未通过校验，代理不会崩溃。它会记录一条警告并回退到内置副本，请求按该副本携带的价格计费。对生产部署来说，这正是需要警惕的失败模式：Pod 启动时的一次瞬时网络错误，会在不触发健康检查失败的情况下悄悄撤销你所有的价格修正。运行中代理的重载失败则保持已加载的表不变。当 `GET /model/cost_map/source` 报告的 `source` 不是 `remote`，或 `fallback_reason` 非空时应告警，参见[检查代理正在使用的价格](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#check-which-prices-a-proxy-is-running)。

### 生产环境检查清单

1. 把文件作为带版本的产物托管在你掌控的基础设施上（通过 `s3://` 读取的 S3 对象、CDN 后面的对象存储，或内部端点），并保证每个代理 Pod 都能在 5 秒内访问到。
2. 对 `/model/cost_map/source` 报告回退的情况设置告警。
3. 与上游表约定再同步节奏，避免新发布模型的价格冻结在分叉时刻。
4. 尽量把自定义表当作临时方案：把修正提交到默认表上游，然后撤销分叉。

## 提前公布的价格变动

当提供商公布一个在未来某天生效的价格时，价格表条目会以 `scheduled_pricing` 记录它，LiteLLM 会在那个时间点切换到新费率，无需重载恰好落在正确时刻。代理仍然必须加载过包含该计划的表，这也是保持周期性重载开启的又一个理由。同一字段也适用于自定义表和 `register_model()`；参见[定时生效的价格](../provider_registration/add_model_pricing#%E7%A4%BA%E4%BE%8B)。

## 故障排查

如果重载后你期待的模型或价格仍然缺失，常见原因是该条目尚未合入 `main`，或各副本持有不同的修订版本。[重载价格数据后模型缺失](../troubleshoot/missing_model)对这两种情况都有讲解。如果某个请求被按 `$0` 或意外费率计费，参见[当请求成本为 $0 时](./model_cost_map#%E8%AF%B7%E6%B1%82%E4%BD%95%E6%97%B6%E8%AE%A1%E4%B8%BA-0)。
