---
title: "部署 ai-memory 到家庭实验室（homelab）"
description: "本指南遵循 bin/deploy 记录的模式。你最终会得到：家庭实验室宿主上一个长驻的 ai-memory 容器，局域网经 http://<host>:49374/mcp 可达。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/deploy.md"
---


本指南遵循 `bin/deploy` 记录的模式。你最终会得到：家庭实验室宿主上一个长驻的 ai-memory 容器，局域网经 `http://<host>:49374/mcp` 可达，配好你的 LLM/嵌入 API key，备份交给你在 `/var/opt/docker/...` 上已经在用的那套。

想要原生 Linux 服务而非 Docker，用[安装指南的 Arch/AUR systemd 路径](/install/#arch-linux-原生包aur)。那种安装模式下系统服务用 `/var/lib/ai-memory` 加 `/etc/ai-memory/`，用户服务用 XDG 用户路径。下面的 Docker 部署保持容器内 `/data`、宿主上 `/var/opt/docker/...`。

发布的 Docker 镜像含 `linux/amd64` 与 `linux/arm64` manifest，x86_64 与 ARM64 的家庭实验室宿主都能原生拉同一 tag。

## 哪些进 git，哪些留在本地

仓库只带**模板**。装着你家庭实验室细节与 API key 的真实文件在旁边、去掉 `.example` 后缀，且被 gitignore。

| 提交（模板） | 实际使用（gitignored） | 装着什么 |
|---|---|---|
| `bin/deploy` | （脚本本身；可安全提交） | 构建/推送/重启逻辑 |
| `bin/deploy.env.example` | `bin/deploy.env` | `SERVER`、`DEPLOY_DIR`、`IMAGE` |
| `docker/docker-compose.prod.yml.example` | `docker/docker-compose.prod.yml` | 镜像 tag、端口映射、卷路径 |
| `docker/.env.production.example` | `docker/.env.production` | LLM + 嵌入 API key |

`.gitignore` 排除实际使用的文件。若你看到其中之一被 stage 了，说明有漂移——提交前先 unstage。

## 首次设置（一次性）

```bash
# 1. 把你的家庭实验室取值填进本地配置。
cp bin/deploy.env.example bin/deploy.env
$EDITOR bin/deploy.env                # 填 SERVER / DEPLOY_DIR / IMAGE

cp docker/docker-compose.prod.yml.example docker/docker-compose.prod.yml
$EDITOR docker/docker-compose.prod.yml   # 设镜像 tag + 必要时调端口
                                         # （它钉住当前 release；对 bin/deploy
                                         # 用与 IMAGE 相同的 tag，如 :homelab）

cp docker/.env.production.example docker/.env.production
$EDITOR docker/.env.production        # 填凭据；选 LLM 提供方（模型覆盖可选）

# 2. 在家庭实验室上创建部署目录。先 source bin/deploy.env，
#    让 SERVER/DEPLOY_DIR 在这个 shell 里导出。
source bin/deploy.env
ssh "$SERVER" "sudo mkdir -p $DEPLOY_DIR/data && \
               sudo chown -R 1000:1000 $DEPLOY_DIR"

# 3. 把 compose + env 拷到家庭实验室。
scp docker/docker-compose.prod.yml "$SERVER:$DEPLOY_DIR/docker-compose.yml"
scp docker/.env.production         "$SERVER:$DEPLOY_DIR/.env.production"

# 4. 跑第一次部署。
bin/deploy
```

第 4 步之后容器应该已经跑起来。验证：

```bash
curl http://<homelab>:49374/mcp
# 预期一个 JSON-RPC 错误（意味着端口可达、服务器有响应）。
# "Connection refused" 说明容器没起来或端口映射不对。

ssh "$SERVER" "docker inspect --format='{{.State.Health.Status}}' ai-memory"
# 预期：healthy
```

## TrueNAS SCALE 及其他 NAS 宿主

TrueNAS 没有现成的目录应用（catalog app），但已发布的镜像可以作为自定义应用跑在任何能运行 Docker 容器的 NAS 上。TrueNAS SCALE 24.10 及更高版本可以从 Compose 文件安装一个。镜像期望的是：

- 镜像 `docker.io/akitaonrails/ai-memory:<version>`（钉住一个版本而非 `latest`，这样一次更新才是一次有意的 tag 变更）；
- 一个挂在 `/data` 的持久数据集（dataset），属主为 uid 与 gid **1000**，即镜像的 `ai-memory` 用户。TrueNAS 应用默认用 uid 568，所以要么把数据集交给 1000，要么让容器以数据集属主的身份运行；
- 把端口 `49374` 发布到局域网；
- 一个 bearer token 和一份允许主机（allowed-hosts）清单，因为服务器从网络上可达（见下一节）。

```yaml
services:
  ai-memory:
    image: docker.io/akitaonrails/ai-memory:<version>
    restart: unless-stopped
    ports:
      - "49374:49374"
    volumes:
      - /mnt/<pool>/apps/ai-memory:/data
    environment:
      AI_MEMORY_AUTH_TOKEN: "<64 hex chars from `ai-memory generate-auth-token`>"
      # 客户端访问 NAS 用的每个名称或地址。
      AI_MEMORY_ALLOWED_HOSTS: "truenas.local,192.0.2.10,localhost,127.0.0.1"
```

镜像自带的 healthcheck 跑的是 `ai-memory healthcheck --timeout-ms 3000`。默认它从 `AI_MEMORY_BIND` 取主机与端口、从 `AI_MEMORY_BASE_PATH` 取归一化后的 base path，然后请求 `http://<host>:<port><base-path>/healthz`。通配绑定映射到环回（`0.0.0.0` 映射到 `127.0.0.1`，`[::]` 映射到 `[::1]`）；IP 字面量或 `localhost` 保持其主机名，因此 `bind = "[::1]:49374"` 会在 `::1` 上探测。其他任何主机名都会在解析之前以显式报错拒绝。`localhost` 可以走系统解析器。要显式探测一个主机名绑定，用 `--url <base-url>`，或把 `bind` 设成 IP 字面量或通配地址。它忽略 `AI_MEMORY_SERVER_URL` 与环境代理变量，不解析也不发送认证，不创建日志文件。如果 `serve` 收到仅命令行生效的 `--bind` 或 `--base-path` 覆盖，把对应的环境变量也设上，让这个独立的探测进程看到同一个目标。超时自配置加载完成之后起算，覆盖的是本地这次请求。

要显式做远程探测，用带主机名、不带内嵌凭据的 `http://` 或 `https://` base URL 跑 `ai-memory healthcheck --url <base-url>`。这种模式使用常规的客户端代理设置，同时保持探测不认证：两种模式都不解析、不发送 bearer/OIDC 凭据，也不碰 `auth.json`。两种模式都要求 `--timeout-ms` 为正、在文件日志开始之前的单线程运行时上运行、只接受 2xx、且从不跟随重定向。四个 Compose 模板都继承所选镜像自带的 `HEALTHCHECK` 而不是覆盖它，所以钉住的旧镜像保留它自己可用的探测。让客户端指向 `http://<nas>:49374` 并带上同一 token，与下文对任何局域网服务器的说明一致。数据集的备份遵循[备份](#备份)：用 `ai-memory backup` 快照，不要直接拷贝在用的 SQLite 文件。

## 安全——bearer token 认证 + 加密传输

默认 `docker-compose.prod.yml.example` 绑 `0.0.0.0:49374` 让局域网够得到 MCP 端点。**绑到局域网又无认证的服务器等于让网络上任何人调用破坏性的 MCP 工具**（删除全部页面、注入假观察、掏空你的 LLM 预算）。ai-memory 内置 bearer token 校验；第一次部署前先打开。

```bash
# 1. 生成 token（32 字节 / 64 个十六进制字符）。
ai-memory generate-auth-token >> docker/.env.production
$EDITOR docker/.env.production    # 给新行加上 AI_MEMORY_AUTH_TOKEN= 前缀

# 2. 同步到家庭实验室 + 重启。
scp docker/.env.production "$SERVER:$DEPLOY_DIR/.env.production"
ssh "$SERVER" "cd $DEPLOY_DIR && docker compose up -d"
```

启动日志现在会显示 `auth=true`。从笔记本验证：

```bash
curl -sI http://homelab:49374/handoff             # → HTTP/1.1 401 Unauthorized
curl -sI http://homelab:49374/handoff \
     -H "Authorization: Bearer $TOKEN"            # → HTTP/1.1 200 OK
```

**然后更新每个 MCP 客户端**发送同一 token。[README 支持矩阵](/#支持矩阵)里的每个客户端，`ai-memory install-mcp --client <name> --auth-token <token>` 都打印确切片段；可运行 `ai-memory install-mcp --help` 看当前接受的取值。智能体 CLI 每次调用都发 `Authorization: Bearer <token>` 头；ai-memory 中间件以常数时间比较校验。对 Claude Code，优先用会话感知桥（session-aware bridge）：`ai-memory install-mcp --client claude-code --session-aware --apply --auth-token <token>` 把 token 保存在 `<data_dir>/auth-token` 而不是 `~/.claude.json`；而且在 `install-hooks --apply --auth-token <token>` 之后，同一条命令不带 `--auth-token` 也能工作，因为桥读取的是钩子持有的那个密钥。

**加密传输。** 局域网上的明文 HTTP 意味着任何抓包的人都能读到传输中的 bearer token（开多用户后还有原生的 `aim_` key）。绑到环回之外或开启多用户时，在 ai-memory 前面加一个 TLS 终结的反向代理（Caddy + Let's Encrypt、Caddy 内部 CA、Cloudflare Tunnel、nginx 或外部证书文件）。

**完整部署指南见[通过反向代理上 HTTPS](/https-via-proxy/)**，包括：

- 何时加 TLS、何时跳过（环回 + stdio 两种情形不需要）。
- 可直接复制的 docker compose 模板：[Caddy](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.caddy.yml) 与 [Cloudflare Tunnel](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.cloudflared.yml)。
- 内部 CA 路径的各操作系统信任库安装（承重的手工步骤）。
- ai-memory 与其他应用共享主机名时，经 `--base-path` / `AI_MEMORY_BASE_PATH` [挂在子路径下](/https-via-proxy/#挂在子路径下)。
- "哪里会出问题"小节，免得你无意间上线安全表演。

对单用户环回的快速开始，只有 bearer token 仍然可接受：token 挡住局域网邻居，环回挡住抓包。部署一旦不再是"单用户单机"，就加上 TLS。

## 日常部署

首次设置之后，后续每次部署只是：

```bash
bin/deploy
```

它本地构建镜像、推到你的 registry、家庭实验室上拉取、重启。家庭实验室上的 compose 文件 + env 文件在部署之间不变；需要改时 scp 新副本 + 重跑 `bin/deploy`。

重启那一步用 SIGTERM 停掉正在运行的容器。镜像用 `tini` 作为 PID 1，把 SIGTERM 与 SIGINT 转发给服务器，并收割孤立的辅助进程。服务器在两种传输上都处理这些信号，并把关闭路径上的每次等待限定在五秒，所以重启（或普通的 `docker stop`、`docker compose down`）会在几秒内排放并退出，而不是耗完监管进程的宽限期、最后落到 SIGKILL。在原生 systemd unit 下，服务器处理同样的信号，所以 `systemctl stop` 是排放，而不是切断持久的 SessionEnd 整编 worker。五秒上限是固定的，不可配置。`docker kill` 仍然是不等排放、直接停掉服务器的方式。已发布的镜像不需要额外的 `docker run --init`。

## 更新 API key

```bash
$EDITOR docker/.env.production
scp docker/.env.production "$SERVER:$DEPLOY_DIR/.env.production"
ssh "$SERVER" "cd $DEPLOY_DIR && docker compose up -d"
```

`docker compose up -d` 读取 env 文件并以新值重建容器。无需重新构建。

## LLM 提供方选择

`.env.production.example` 默认 **OpenRouter 上的 Kimi 2.6**（openai-compat 传输，每百万 token $0.73/$3.49）。其他选项：

| 提供方 | 模型 | 约每次整编成本 | 说明 |
|---|---|---|---|
| anthropic | `claude-haiku-4-5` | ~$0.02 | **推荐默认。** 速度、克制与分类质量的最佳平衡。不是推理模型。 |
| openai-compat（OpenRouter） | `moonshotai/kimi-k2.6` | ~$0.013 | 推理模型；每次整编延迟约 2-3 分钟。整编是即发即忘的所以无妨。 |
| openai | `gpt-5.4-mini` | ~$0.002 | 更便宜更快的替代。质量尚可。 |
| openai-oauth | `gpt-5.5` | ChatGPT 订阅 | ChatGPT/Codex 后端。在服务器宿主上跑 `docker exec -it ai-memory ai-memory auth login openai-oauth`，让 `<data_dir>/auth.json` 落进挂载的数据卷。 |
| copilot | `gpt-5.5` | GitHub Copilot 订阅 | GitHub Copilot Chat 后端。在服务器宿主上跑 `docker exec -it ai-memory ai-memory auth login copilot` 或设 `COPILOT_GITHUB_TOKEN`。 |
| gemini | `gemini-3.5-flash` | 免费额度够个人用 | Google 托管，原生 `responseSchema` 结构化输出。设 `GEMINI_API_KEY`（或 `GOOGLE_API_KEY`）。 |
| openai-compat（Ollama） | `qwen3:32b` | $0 | 自托管。设 `AI_MEMORY_LLM_BASE_URL=http://host.docker.internal:11434/v1`。质量取决于模型。 |

> **不推荐：** 推理模式模型（推理模式的 Kimi-K2.6、开 extended thinking 的 Claude、GPT-o3、Gemini "thinking" 变体）。它们先在内部推理上烧 token 预算再输出，遇到严格 JSON 的整编提示词会挂起或输出空响应。非用不可就关掉推理。对 vLLM / SGLang 托管的 Qwen3 级模型，本地等价做法是 `AI_MEMORY_LLM_COMPAT_DISABLE_THINKING=true`（它在每次 openai-compat 请求上发送 `chat_template_kwargs: {"enable_thinking": false}`）；如果引擎仍然截断结构化载荷或返回空内容，任务会以终结性的 `truncated-response` / `empty-content` 报错快速失败，而不是重试。

ai-memory 的托管 OpenAI 系提供方对结构化输出用 `json_schema` 严格模式。OpenAI 提供方把 schemars 输出归一化进 OpenAI 支持的子集（`additionalProperties: false`、完整的 `required`、生成的枚举 `anyOf`、普通 `$ref` 节点）。`openai-compat` 本地与网关端点默认用同样的 schema 约束请求，对显式能力拒绝或畸形输出有宽容回退。不兼容的端点设 `AI_MEMORY_LLM_COMPAT_STRICT=false`。换冷门本地模型时，先跑一次 `ai-memory llm-test` 再信任它。

每个聊天提供方把单次 HTTP 请求限制在 300 秒。慢的托管网关（在免费聚合层上观察到过）可能把长补全流过这个上限，导致每个请求都以 `http: error sending request` 失败；在容器环境里调大 `AI_MEMORY_LLM_TIMEOUT_SECS` 以匹配网关最坏情况的生成时间。

## 备份

> **2.0 升级提示：** 2.0 镜像的首次启动会运行 OKF 格式迁移：它在碰任何东西之前，先把整个数据目录归档到卷上的 `/data/backups/`（自动检测容器；`AI_MEMORY_BACKUP_DIR` 可覆盖归档位置）。wiki 首页会显示归档的位置，直到你把它删掉。见[2.0 迁移](/migration-2-0/)。

数据目录就是你在 `docker-compose.prod.yml` 里挂载的（默认：`/var/opt/docker/utils/ai-memory/data/`）。包含：

```
data/
├── wiki/    # markdown——用 rsync 备份或 git push 到远端
├── raw/    # 不可变的会话日志归档
├── db/     # memory.sqlite（FTS5 + 实体 + page_embeddings）
├── logs/   # 按日滚动的 tracing
└── models/ # 预留给未来的本地嵌入器
```

时间点一致性快照：

```bash
ssh "$SERVER" "docker exec ai-memory /usr/local/bin/ai-memory backup --to /data/snapshot-$(date +%F).tar.gz"
scp "$SERVER:$DEPLOY_DIR/data/snapshot-$(date +%F).tar.gz" ./backups/
```

`ai-memory backup` 命令用 SQLite 的在线备份 API，快照期间的写入保持一致。

想要远程优先（remote-first）的备份模式——定时把数据目录 rsync 进一个 git 镜像、推到一个私有仓库，再给 DB 与模型配一个 tar 包——见[备份](/backup/)以及 [docs/examples/backup/](https://github.com/akitaonrails/ai-memory/blob/main/docs/examples/backup/README.md) 里的完整示例。

## 在人与人或多个智能体外壳之间共用一台服务器

一台部署好的服务器是受支持的共享项目方式，无论是队友之间共享，还是你自己跑的多个智能体外壳（harness）之间共享。把 URL 交出去之前先检查两件事。

**一个数据目录只跑一台服务器**：让两个 `ai-memory serve` 进程指向同一个 `data/`（同步文件夹、NFS 挂载、同一卷上的两个容器），它们会各自跑自己的写入器 actor 与自己的 wiki git 句柄。SQLite 扛得住；wiki 与进程内状态扛不住。跑一台服务器、让所有人都连到它——共享知识模型依赖的也正是这一点。

**检查隔离模式**：不带作用域的 MCP 调用经由一个指针解析"当前项目"，自 v1.39 起该指针按调用方分别记键。启动行会说明当前生效的是哪种模式：

```
active-project isolation mode mode=PerActor …
```

`PerActor` 是默认值，也是共享服务器上你想要的那个。`Single` 是单个全进程共享的槽位。单个外壳用没问题，但并发会话会共享它，而且不带作用域的**写入**同样经它解析。见 [auto-scope](/auto-scope/) 与[多用户归因的"为团队运行"一节](/users/#为团队运行)。

### 一台服务器能承受多少负载

每次写入都经过单个写入器 actor——这适合 SQLite，但也设了上限。以下数字是实测而非估算，来自 `cargo test -p ai-memory-store --test writer_throughput -- --ignored --nocapture`：

| 并发写入者 | 吞吐 | 平均延迟 |
|---|---|---|
| 1 | 42/s | 23.9 ms |
| 8 | 295/s | 3.4 ms |
| 32 | 698/s | 1.43 ms |
| 128 | 700/s | 1.43 ms |

**上限约为每秒 700 次写入**，在 32 个并发写入者附近达到，此后走平：128 个写入者产出同样的吞吐、同样的延迟。过了饱和点，服务器施加背压（backpressure）而不是劣化。队列以 1024 为界、发送会等待空位，所以大于队列的突发只会拖慢它的生产者，而每一笔写入仍然落地。没有东西被丢弃，也没有东西无限增长。

**单写入者的延迟由 `fsync` 主导，而非 CPU**：每次提交一条观察大约花一次磁盘同步；并发让 SQLite 把 WAL 提交合并起来，这正是吞吐升 17× 而单次写入延迟反而*下降*的原因。

做容量规划时的参考：一个活跃工作的智能体每次工具调用大约发出一条生命周期写入。即使按悲观估计每个智能体每秒一次工具调用，~700/s 也相当于几百个并发活跃的智能体——远超一个团队，也远超大多数共享部署。先坏掉的会是写入者以外的环节。

依赖这些数字之前先记两个注意点。它们是在一块高速本地磁盘上测的；由于开销在 `fsync`，网络文件系统或慢卷上的数字会明显更低——这也是把数据目录放在本地存储上的又一个理由。它们测的还是存储层，不是 HTTP 前门；一个能把这里打满的部署，更可能被智能体一侧而不是 SQLite 限住。

### 限制 Tokio 运行时线程数

`AI_MEMORY_WORKER_THREADS` 与 `AI_MEMORY_MAX_BLOCKING_THREADS` 是进程级的环境控制项，作用于使用多线程 Tokio 运行时的命令，包括 `serve`。它们在配置加载之前读取一次。`hook`、`hook-drain`、`healthcheck` 这类 current-thread 命令不读取也不使用它们，而且这两个变量都不是 `config.toml` 的键。

对 worker 而言，有效的 `AI_MEMORY_WORKER_THREADS` 覆盖 Tokio 原生的 `TOKIO_WORKER_THREADS`；没有这个 ai-memory 覆盖时，Tokio 先用原生变量、再用 `available_parallelism()`。worker 值设定 1 到 256 之间的精确数量。`AI_MEMORY_MAX_BLOCKING_THREADS` 额外设定阻塞池上限，范围 1 到 512；未设置时该上限保持 Tokio 默认的 512。

为零、畸形、非 Unicode、解析溢出以及超限的 ai-memory 取值都会被各自独立、静默地忽略。特别是，被拒绝的 worker 值并不会把池钳到 256：它让 Tokio 的原生解析原样生效，结果可能超出可接受范围。这个早期调度器设置在本地化与日志初始化之前运行，因此不会单独发一条启动警告。

两个 ai-memory 取值都有效时，合计上限是 256 个 worker 加 512 个额外阻塞线程（768）。这不是硬性的进程线程上限：Tokio 或其他库还能创建别的线程，原生 worker 回退也会让总数更大。阻塞池还要服务 stdio 传输、DNS 与 `spawn_blocking`。用 stdio 时，上限过低会让工作排在 stdin 读取之后；特别提醒：没有针对工作负载的饱和测试，就不要把 `1` 当作推荐的生产设置。

## 回收磁盘空间

SQLite 不会把已删除的空间还给文件系统。被删除的行把它们的页留在 **freelist**（空闲页链表）上，数据库再次增长时 SQLite 会复用它们。对一个稳定使用的库来说，这是正确行为，无需关注。

`ai-memory status` 会报告决定是否值得处理的数字：

```
  storage:      2.4 GiB on disk, 610.0 MiB reclaimable (25.4%)
    `ai-memory compact --confirm` would return it (blocks writes while it runs)
```

只有当积压值得动手处理时，提示行才会出现。出现时：

```bash
ssh "$SERVER" "docker exec ai-memory /usr/local/bin/ai-memory compact --confirm"
```

压缩（compaction）不删除任何东西。它重建 FTS 索引并执行 `VACUUM`。

在大库上，`VACUUM` 可能超过反向代理的超时（Cloudflare 在 120 秒后返回 `524`，而服务器仍在继续压缩）。改为在后台启动再跟进查询，使用 [bearer token 认证](#安全bearer-token-认证--加密传输)一节里的 root bearer token：

```bash
curl -X POST http://homelab:49374/admin/compact \
     -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' \
     -d '{"confirm": true, "background": true}'          # → 202, state: running
curl http://homelab:49374/admin/compact \
     -H "Authorization: Bearer $TOKEN"                   # state: running | succeeded | failed
```

状态存在服务器内存里：重启之后又变回 `idle`。一旦服务器有了用户，这些路由就仅限 root——与所有 `/admin/*` 路由一样。

### 不要安排无条件的每夜 VACUUM

不要给它加一个每晚运行的 cron 条目：

- `VACUUM` 拿**排他锁**并重写整个数据库。期间所有写入都被阻塞，在大库上这就是几分钟。这台服务器要应答 hook 流量，阻塞写入就会丢捕获。
- 它需要大约等于数据库自身大小的空闲磁盘空间，所以这个每夜任务还给空闲空间设了一个永久下限。
- 由于 SQLite 复用空闲页，稳定使用的库通常几乎没什么可回收。这个每夜任务在大多数夜晚都付出全部代价却毫无收益。

真正留下大片 freelist 的是**一次性删除**：一次 `purge-project`、一次大规模的保留清理（retention sweep）、一次跨数月情节性页面的 `forget-sweep`。它们是一次性发生、而非按计划发生，而那些破坏性命令本来就为这种时刻内联提供了 `--compact`。

如果你确实要把它自动化，就让它**以条件触发**——依据上面的数字——并放到闲时：

```bash
#!/usr/bin/env bash
# /usr/local/bin/ai-memory-compact-if-worthwhile
set -euo pipefail

RECLAIMABLE=$(ai-memory status --json | jq '.storage.reclaimable_bytes')
THRESHOLD=$((1024 * 1024 * 1024))   # 1 GiB——按你的库调整

if [ "$RECLAIMABLE" -ge "$THRESHOLD" ]; then
    ai-memory compact --confirm
fi
```

用 systemd timer（`OnCalendar=Sun 04:00`、`Persistent=true`）或宿主上的 cron 条目驱动它。一个通常什么都不做的每周检查只花一次廉价的 `status` 调用；一个通常什么都不做的每夜 `VACUUM` 则每晚都要付一次写入停顿。

### 压缩不会做的事

它不是擦除。wiki 的 git 历史把页面内容保存在它的对象与提交信息里，更早拍的备份也仍然保有全部内容。压缩只是从在用的 SQLite 文件里收回字节。这件事本身就值得做，但它并不保证内容不可恢复。完整边界见[生命周期操作](/lifecycle-ops/)。

## 回滚

```bash
ssh "$SERVER" "cd $DEPLOY_DIR && \
               docker tag $IMAGE $IMAGE-rollback && \
               docker pull $IMAGE@sha256:<old-digest> && \
               docker tag $IMAGE@sha256:<old-digest> $IMAGE && \
               docker compose up -d --pull never --force-recreate ai-memory"
```

最简单的回滚是按 digest 拉回旧镜像。我们不提供 `bin/rollback`，因为正确做法是每次部署前留着上一个镜像 tag（Docker Hub 按 digest 免费保留每次推送）。

## 看日志

```bash
ssh "$SERVER" "docker logs -f --tail 100 ai-memory"
```

或在宿主上浏览按日滚动的日志：

```bash
ssh "$SERVER" "ls -la $DEPLOY_DIR/data/logs/"
ssh "$SERVER" "tail -100 $DEPLOY_DIR/data/logs/ai-memory.log.$(date +%F)"
```

## 故障排查

- **`curl http://<host>:49374/mcp` 得到 `Connection refused`**：容器没起来，或端口映射绑在了 `127.0.0.1` 而非 `0.0.0.0`。在家庭实验室上查 `docker ps`。
- **`unhealthy` 状态**：容器在跑但内嵌的 `ai-memory healthcheck` 探测失败。最可能是服务器不再接受 HTTP 连接，或数据目录权限与容器用户（uid 1000）不匹配。在宿主上 `sudo chown -R 1000:1000 $DEPLOY_DIR/data` 修复数据目录权限。一个更缓慢的成因（以天计，而非分钟计）是死对端连接（笔记本休眠、VPN 抖动）在没有 TCP keepalive 的情况下累积、耗尽 fd；`serve` 默认开启 TCP keepalive（`tcp_keepalive_secs = 60`，用 `AI_MEMORY_TCP_KEEPALIVE_SECS` 调整，或 `=0` 禁用）（#792）。
- **换模型后的嵌入不匹配**：存储的 `(provider, model, dim)` 三元组与配置不同时，启动会记警告。混合检索忽略过期行直到重新嵌入。正常启动服务器，然后跑 `ai-memory embed --force` 重建 workspace 里每个项目，或加 `--project <name>` 限定重建范围。启用后，计划内嵌入回填也能补缺失行。
- **捕获看起来延迟，或观察缺失**：`ai-memory status` 报告本地钩子暂存（spool）的健康度：有多少事件在客户端排队、最老一条的年龄、以及投递失败的总次数：

  ```
    spool:
      pending:    2
      oldest:     15m 0s
      retries:    4
  ```

  最老条目的年龄持续增长意味着投递积压。`pending: 0` 却仍缺观察时，在受影响项目的 checkout 里运行 `ai-memory doctor`。它会把本地外壳最近的会话与服务器对该项目的捕获计数做对比。

  暂存区位于**客户端的数据目录**，即使 `AI_MEMORY_SERVER_URL` 指向家庭实验室也一样。成功时 `status --json` 在 `spool` 下报告 `pending`、`oldest_age_ms` 与 `retries_total`。服务器不可达时，该命令以非零码退出、stdout 留空，并把本地暂存报告打印到 stderr。

- **提供方失败**：`ai-memory status` 从最近一次真实提供方调用报告被动 LLM 与嵌入健康度。新进程在服务器真正用到该角色前报告 `unknown`；它不为健康报告探测提供方或花费 token。提供方调用在检查 TLS 的防火墙或杀毒软件后面以 `invalid peer certificate: UnknownIssuer` 失败时，见[通过反向代理上 HTTPS](/https-via-proxy/#出站-llm-调用在-tls-检查型防火墙后失败)。
- **容器重启循环**：查 `docker logs ai-memory`——顶部 `ai-memory starting` 行报告解析后的配置；缺少必需环境变量（如选了 `openai-compat` 却没设模型）会在这里带清晰报错失败。
