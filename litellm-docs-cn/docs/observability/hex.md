---
title: "面向 LiteLLM 消费数据的 Hex 成本仪表板"
sidebar_label: Hex
description: 把 Hex 接入 LiteLLM 现有的 Postgres 报表表，导入成本仪表板，并在 LiteLLM UI 中落实后续动作。
---

# 用 Hex 分析 LiteLLM 成本

LiteLLM 把每日消费总额存放在 Postgres 中，Hex 通过只读连接读取这些总额。你可以先阅读[三步指南](https://docs.litellm.ai/blog/hex-litellm-roi)，或直接打开[公开的 Hex 演示](https://app.hex.tech/01a18e4b-6e94-7328-831c-e5ab0e2e00e7/app/LiteLLM-AI-cost-and-ROI-demo-034p688gOAllaldLw72Oat/latest)。演示使用合成数据，无需登录即可查看。

## 连接 Postgres

在 **Hex Settings → Data sources → + Connection → Postgres** 中添加你的 LiteLLM Postgres 数据库。网络访问与 TLS 的配置请与数据库管理员确认。可以复用现有的只读账号，读副本可选。

| 现有表 | 报表字段 |
| --- | --- |
| `LiteLLM_DailyTeamSpend` | `date`、`team_id`、`model`、`model_group`、`spend`、请求数/状态计数、提示词与补全 Token 计数。 |
| `LiteLLM_TeamTable` | `team_id`、`team_alias`。联表后可提供团队显示名称。 |

查询不会选取 `api_key`，也不会读取凭据表。请把 Hex 角色的权限限定在上表所列字段之内。它读取最近 60 个完整的 UTC 日，仪表板默认展示 30 天。请确认按日聚合的数据已落库，且保留时长覆盖你的报表周期。

管理员已创建只读账号时的授权示例：

```sql
GRANT SELECT (date, team_id, model, model_group, spend, api_requests,
  successful_requests, failed_requests, prompt_tokens, completion_tokens)
ON public."LiteLLM_DailyTeamSpend" TO hex_reader;
GRANT SELECT (team_id, team_alias)
ON public."LiteLLM_TeamTable" TO hex_reader;
```

## 导入团队成本模板

下载 [Postgres 模板](https://docs.litellm.ai/hex/litellm_team_cost_postgres.hex.yaml)。在 **Hex Home** 中，点击 Project 和 Thread 旁边的 **+**，再选择 **Upload project**。在上传对话框中点击 **Upload** 并选中该文件。你需要一个可创建项目的 Hex 角色。

![Hex 的 Upload project 上传对话框](/img/hex/import-project.png)

打开 **Source**，选中你的 Postgres 连接，然后 **Run all**。两个团队筛选条件留空即覆盖所有有权限的团队，也可填入一个团队 ID。把 App 发布给目标受众，并添加定时运行以保持数据刷新。

模板版本：**2.0.0**。{/* keep-version-note: Hex template version, not a LiteLLM release */} 导入的副本不会自行更新。替换仪表板前，请先查看[源码与变更日志](https://github.com/BerriAI/litellm-docs/tree/main/static/hex)。

按日数据源包含成本、请求数、Token 数以及已知的成功/失败计数。延迟、首 Token 时间（TTFT）与响应缓存命中率则不可知。演示之所以能展示这些指标，是因为它生成了合成的请求级测量数据。

## 在 LiteLLM 中完成闭环

通过 **Teams → your team → Settings → Edit Settings** 修改团队模型别名或设置其预算；通过 **Models + Endpoints → Auto Router** 配置分层路由。确认应用实际调用的是所配置的别名或路由器，再在 Hex 中对比下一个完整的报表周期。

参见 [UI 操作演示](https://docs.litellm.ai/blog/hex-litellm-roi#3-take-an-action-in-litellm)、[Auto Router 配置](/docs/auto_router/setup)与[团队预算指南](/docs/proxy/team_budgets)。

## 其他模板

[团队演示 YAML](https://docs.litellm.ai/hex/litellm_team_cost_demo.hex.yaml) 无需数据库即可运行。要快速查看仪表板，实时公开应用仍是最快的途径。

下面的可选项目 ROI 模板使用请求日志元数据做项目归属。它们需要下文描述的聚合视图，并把业务价值与记录到的 LLM 成本分开管理。

## 受限视图选项

如果需要时间类指标以及基于请求元数据的项目归属，可以使用这个可选的请求日志数据源。它的受限只读账号不得读取原始消费日志表。下面的步骤先安装聚合视图，再接入受限只读账号。

### 准备消费视图

请数据库管理员在包含 `public."LiteLLM_SpendLogs"` 的数据库中执行 [setup-postgres.sql](https://docs.litellm.ai/hex/setup-postgres.sql)。让管理员先创建一个名为 `hex_reader` 的专用只读账号；若使用其他账号，请相应调整两条授权语句。凭据保存在 Hex 的连接设置中。

这段 SQL 会创建 `litellm_analytics.spend_daily_v1`。Hex 可读取过去 60 个完整 UTC 日的按日聚合数据。该视图暴露项目与团队标识、模型名、消费金额、用量、耗时与缓存计数，不包含请求内容、响应内容、IP 地址、密钥哈希和原始元数据。给 Hex 登录账号授予该视图的访问权限，源表则一律不授权。

如果分析查询带来过大负载，可以考虑使用读副本。请确认你的部署确实把请求日志写入 Postgres，且历史保留时长足以支撑你要做的对比。视图无法找回已过期或未记录的请求。较早的 LiteLLM schema 可能缺少某个字段，请让管理员把该指标标记为未知，而不是编造一个值。

视图做项目归属时，先读 `metadata.user_api_key_project_id`，再读 `metadata.project_id`。团队归属保存在单独的 `team_id` 列中。请结合自己的数据检查这一映射，并按你的部署调整。缺失项目归属的记录显示为 `(unassigned)`。

### 在 Hex 中添加连接

在 Hex 中打开 **Settings → Data sources → + Connection → Postgres**，填入只读账号的主机、端口、数据库和认证信息，并按管理员要求配置网络与 TLS。防火墙或 SSH 设置参见 [Hex 的 Postgres 指南](https://learn.hex.tech/docs/connect-to-data/data-connections/setup-guides/connect-to-postgres)。

![凭据字段为空的 Hex Postgres 连接表单](/img/hex/postgres-connection.png)

刷新连接的 schema，确认 schema 浏览中包含 `litellm_analytics`，并确认能查询 `spend_daily_v1`。

```sql
SELECT *
FROM litellm_analytics.spend_daily_v1
ORDER BY day DESC
LIMIT 20;
```

### 导入并运行仪表板

下载[受限视图 Postgres 项目](https://docs.litellm.ai/hex/litellm_roi_postgres.hex.yaml)。在 Hex Home 中依次选择 **+ → Upload project → Upload**，并选中该 `.hex.yaml` 文件。打开 **Source** SQL 单元格，选择你的 Postgres 连接，然后运行全部单元格。

在 **Settings** 中选择报表日期。默认覆盖最近 30 个完整 UTC 日，结束日期不含当天。用 Project 和 Entity 输入框可以只查看某个范围，留空则查看连接可读的全部数据。

![含合成演示数据的 Hex 项目成本仪表板](/img/hex/roi-overview.png)

该仪表板包含项目和实体排行表、消费占比、每日消费、模型构成以及成本变化复核队列。它把最近 7 个完整日与前 7 个完整日对比，当两个窗口在全部 7 天都有记录时，对超过 25% 且超过 10 美元的成本上涨做出标记。请把单请求成本与总消费放在一起看，以区分流量上涨和单位成本上涨。

## 补充业务价值以计算 ROI

打开 **Settings**，在 `value_data` 中填入财务认可的、与所选报表周期对应的数值：

```python
value_data = pd.DataFrame([{
    "project_id": "support-assistant",
    "value_usd": 5000,
    "other_cost_usd": 1000,
    "coverage_start": report_start,
    "coverage_end": report_end,
}])
```

这里的数字只是示例，用于说明输入结构，请替换为经过确认的项目数据。其他成本应包含基础设施、自动化、许可和人力。业务价值可采用已实现收入或经认可的节省成本估算，并避免同一收益重复计入。

仪表板按 `(business value - LLM spend - other costs) / (LLM spend + other costs)` 计算 ROI。只有当你提供了一个匹配的项目与报表周期——每一天都有消费记录、且没有标记为未知的成本——ROI 才会给出数值。ROI 需要项目完整范围，因此一旦按 Entity 过滤，ROI 就保持未知。用于财务汇报前，请先核实日志完整性，并把 LiteLLM 之外的成本计入。

![含合成数据的 Hex 模型构成与成本变化复核](/img/hex/roi-cost-changes.png)

## 发布并保持更新

把 App 发布给目标受众，并配置 [Hex 定时运行](https://learn.hex.tech/docs/share-insights/scheduled-runs)以刷新已发布的结果。指定一名仪表板负责人，负责检查失败的运行、数据源保留时长和归属字段变化。如需告警，请在 Hex 中配置通知；模板自带的复核队列不会发送消息。

部门级别的访问控制应通过数据库权限与 Hex 共享设置来实施。能编辑输入框的查看者就能改变其查询范围，Project 和 Entity 筛选条件并不提供访问控制。如果不同部门需要看到不同数据，请分别创建受限连接和仪表板。

## 解读指标

| 指标 | 定义与限制 |
| --- | --- |
| 消费 | 已记录的 LiteLLM 消费之和。请确认币种，模板标注为美元。部分部署会把无法计算的成本记为 0，因此要与提供商账单核对。 |
| 失败率 | 失败数除以已知成功/失败状态的请求数。质量表会统计状态未知的请求。 |
| 缓存命中率 | 按日聚合数据源上不可知。在请求日志数据源上，为 LiteLLM 响应缓存命中数除以缓存标志已知的请求数。提供商的提示词缓存使用不同字段。 |
| 延迟与 TTFT | 按日聚合数据源上不可知。在请求日志数据源上，为时间戳有效请求上的加权平均值。TTFT 的覆盖情况取决于补全开始时间的日志记录。 |
| 缺失的日期 | 按日图表中的缺口。某天缺一行，可能是没有流量，也可能是日志缺失。 |
| 缓存节省 | 需要提供商的缓存 Token 用量和价格基准。本模板不做此项估算。 |

## 模板维护

模板文件与 SQL 约定都在文档仓库中做版本管理。Hex 模板检查会校验 Hex 文件的 schema、执行演示、测试缺失值与筛选条件，并在一个一次性的 Postgres 数据库上验证 SQL 和只读账号授权。检查项与变更日志见[模板 README](https://github.com/BerriAI/litellm-docs/blob/main/static/hex/README.md)。
