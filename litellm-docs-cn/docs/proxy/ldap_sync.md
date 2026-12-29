---
title: LDAP 团队同步
description: 按计划把 LDAP 组同步到 LiteLLM 团队，匹配已有用户，并在成员离开时移除成员资格与团队密钥。
---

# LDAP 团队同步

<SinceVersion v="1.113.0" />

<EnterpriseFeature free />

让 LiteLLM 团队成员资格与选定的 LDAP 组保持一致。代理按计划读取目录，创建缺失的团队，并向这些团队添加或移除**已有 LiteLLM 用户**。它从不删除团队或用户，也不创建用户、修改用户档案或全局角色，也不处理登录。它还可以选择[停用目录账号已禁用的用户](#deactivate-users-whose-directory-account-is-disabled)。

如果身份提供商（identity provider）需要开通用户与团队，请使用 [SCIM](../tutorials/scim_litellm.md)。LDAP 同步从你的目录拉取组成员关系；SCIM 则接收来自身份提供商的更新。不要让两者管理同一个团队名册。

## 开始之前

你需要一个带数据库的代理、共享 Redis，以及 `litellm[proxy]` 依赖。即使只有单个 worker 也需要 Redis。每个副本必须使用相同的数据库、协调 Redis 和 LDAP 配置。

LDAP 账号需要对每个选定组、其完整成员名单以及每个用户的匹配身份属性拥有读权限。使用带受信服务器证书的 LDAPS 或 StartTLS。在期望用户加入团队之前，先通过现有流程为他们开户。

:::warning LDAP 接管匹配到的团队成员资格

一旦启用写入，LDAP 会替换每个匹配团队的名册，包括手动添加的成员。移除成员时还会删除该成员在该团队的密钥。先从窄的组过滤器和试运行（dry run）开始。

:::

## 配置试运行

把以下内容加进你现有的代理配置。`approved-model` 是 `model_list` 中的一个模型名。

```yaml title="config.yaml"
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  coordination_redis:
    host: os.environ/REDIS_HOST
    port: os.environ/REDIS_PORT
    password: os.environ/REDIS_PASSWORD
  ldap_sync:
    enabled: true
    server_url: ldaps://ldap.example.org:636
    bind_dn: os.environ/LDAP_BIND_DN
    bind_password: os.environ/LDAP_BIND_PASSWORD
    group_search_base: ou=groups,dc=example,dc=org
    group_filter: "(cn=project-*)"
    user_search_base: ou=people,dc=example,dc=org
    group_id_attribute: cn
    group_name_attribute: cn
    member_attribute: member
    user_match_attribute: mail
    litellm_match_field: user_email
    schedule: "*/30 * * * *"
    max_run_seconds: 600
    dry_run: true

litellm_settings:
  default_team_params:
    models: [approved-model]
    max_budget: 100
    budget_duration: 30d
```

在启动前设置引用到的环境变量。`LDAP_BIND_DN` 和 `LDAP_BIND_PASSWORD` 使用只读服务账号。仅当目录允许匿名读取时才省略这两个绑定（bind）字段。若使用私有证书颁发机构，添加 `ca_cert_path` 指向挂载在每个代理副本中的 CA bundle 路径。证书校验始终启用。

对于 StartTLS，把 `server_url` 换成 `ldap://ldap.example.org:389` 并添加 `start_tls: true`。已启用的同步会拒绝明文 LDAP，包括匿名访问和试运行。

启动或重启代理，并开启信息级日志：

```bash
LITELLM_LOG=INFO litellm --config config.yaml --num_workers 2
```

任务按配置的 UTC cron 计划运行，而不是启动后立即运行。例如 `schedule: "0 1 * * *"` 每天在 01:00 UTC 运行，与代理何时重启无关。想更早测试试运行，可以临时使用高频 cron 表达式（如 `"*/5 * * * *"`），并在代理的正常 stdout/容器日志中查看 `LDAP sync` 消息。试运行消息会报告团队 ID、是否将创建团队，以及要添加或移除的用户 ID。匹配消息统计匹配与未匹配的用户数。跳过的组和团队会作为警告记录并附带原因。例如：

```text
LDAP sync skipped group_dn=cn=project-delta,ou=groups,dc=example,dc=org: LDAP member is not a user entry
LDAP sync team_id=project-gamma matched_users=0 unmatched_users=0
LDAP sync skipped team_id=project-gamma: group resolved to no LiteLLM users but the team has 1 members; set allow_empty_groups to remove them
LDAP sync team_id=project-beta matched_users=2 unmatched_users=0
LDAP sync dry_run team_id=project-beta create_team=False add=['alice'] remove=['carol']
LDAP sync team_id=project-alpha matched_users=1 unmatched_users=1
LDAP sync dry_run team_id=project-alpha create_team=True add=['alice'] remove=[]
```

在把 `dry_run` 改为 `false` 并重启所有副本之前，先确认名册。每次计划触发只有一个副本执行同步，因为 Redis 任务锁会持续到下一次 cron 触发时刻前一秒。因此运行后很快重启，会在下一次计划运行时应用变更，而不是立即应用。

下一次成功运行后，在管理界面（Admin UI）或通过 API 检查团队。将 `LITELLM_PROXY_URL` 设置为代理的 base URL（不带尾部斜杠）。对于默认端口上的本地代理，在设置了 `LITELLM_MASTER_KEY` 的第二个终端中运行以下命令。

```bash
export LITELLM_PROXY_URL=http://localhost:4000
curl "$LITELLM_PROXY_URL/team/info?team_id=project-alpha" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

## 匹配组与用户

配置的 `group_id_attribute` 与 LiteLLM 的 `team_id` **完全精确**匹配。使用默认的 `cn` 时，`cn` 为 `project-alpha` 的组会创建或更新团队 ID `project-alpha`。仅有相同显示名而 ID 不同的团队不会被采用。请选择一个在组重命名后保持稳定的唯一字符串；不支持二进制 ID。

团队 ID 只能在创建团队时指定，通过管理界面中的可选 **Team ID** 字段或 `/team/new` 的 `team_id`。未指定而创建的团队会得到一个生成 ID，任何 LDAP 组都不会匹配到它。要让已有团队纳入 LDAP 同步，它必须已经使用该组的 ID；否则同步会创建一个新团队。

`group_name_attribute` 仅在创建团队时设置显示名。新团队继承 `default_team_params`，与 SCIM 创建的团队一样。已有的名称、预算、模型访问权限和其他团队设置保持不变。保留的成员保持其角色；新增成员获得普通成员角色。

默认情况下，组的 `member` 属性包含用户 DN（即用户记录的完整地址）。任务读取每个用户记录的 `mail` 属性，并将其与已有的 LiteLLM `user_email` 匹配，忽略邮箱大小写。未匹配的用户会被跳过，待正常开户后的后续运行再处理。

若要用其他身份字段，把 `user_match_attribute` 设为 LDAP 字段，把 `litellm_match_field` 设为 `user_id` 或 `sso_user_id`。这些值精确匹配。对于 POSIX 组，把 `member_attribute` 设为 `memberUid`；任务会用 `member_lookup_attribute`（默认 `uid`）在 `user_search_base` 中搜索。其他成员关系属性（如 `uniqueMember` 或 `roleOccupant`）按完整 DN 处理。每个成员必须是具有 `person`、`organizationalPerson`、`inetOrgPerson`、`user` 或 `posixAccount` 对象类的用户条目。任何其他成员（包括嵌套组）都会导致其所在组被跳过。

:::warning 保护用于匹配的身份

使用取值由受信管理员或你的身份系统控制的匹配字段。邮箱匹配不验证邮箱地址的所有权。如果有人能修改用于匹配的 LiteLLM 字段，同步就可能把他的账号关联到另一个目录身份。只有当另一字段的写权限同样受控时，换用该字段才是安全的。

:::

修改 LDAP 身份而不更新匹配的 LiteLLM 字段，会让该用户变为未匹配。下一次同步可能移除该用户及其团队密钥。默认情况下，如果没有用户匹配，LiteLLM 会跳过已有成员的团队。在下一次运行前协调好身份变更。

## 停用目录账号已禁用的用户

在目录中禁用一个账号会阻止其登录，但对应的 LiteLLM 用户及其密钥仍然可用。把 `disabled_user_filter` 设为一个能选出已禁用账号的 LDAP 过滤器，每次运行还会额外停用这些账号匹配到的 LiteLLM 用户。该设置默认关闭，过滤器取决于你的目录。Active Directory 用 `userAccountControl` 的第 2 位标记已禁用账号：

```yaml
general_settings:
  ldap_sync:
    disabled_user_filter: "(userAccountControl:1.2.840.113556.1.4.803:=2)"
```

OpenLDAP 没有标准等价物，请使用你的目录所设置的属性，例如 `(pwdAccountLockedTime=000001010000Z)` 或 `(employeeType=disabled)`。

任务会用该过滤器在 `user_search_base` 中搜索，从返回的每个用户条目读取 `user_match_attribute`，并按与组成员相同的匹配方式将其对应到 `litellm_match_field`。每个匹配到的用户都按 SCIM `active: false` 更新停用用户的方式停用：用户被标记为 inactive，其名下的每个密钥（个人的或团队的）都被封锁并停止鉴权。用户记录、其密钥、花费和团队成员关系都会保留。启用审计日志（`litellm_settings.store_audit_logs: true`，需企业版权限）时，每次停用都会为该用户写入一条审计日志，变更者为 `ldap_sync`。未启用时用户仍会停用，只是没有审计条目，代理会在启动时记录一条警告。

只有匹配到已禁用目录条目的 LiteLLM 用户会被处理。本地管理员、服务账号以及其他没有目录匹配的用户不受影响；没有对应 LiteLLM 用户的已禁用账号也绝不会创建用户。如果已禁用账号搜索失败或返回部分结果，该次运行不会停用任何人。如果两个 LiteLLM 用户匹配到同一个已禁用身份，两者都保持活跃，并记录一条警告。如果过滤器未选中的账号与某个已禁用账号具有相同的 `user_match_attribute` 值——例如返聘人员保留了旧账号的邮箱——对应的 LiteLLM 用户保持活跃，并记录一条警告。过滤器和这项检查都只看到 `user_search_base` 之下的账号，因此请把它指向包含全部用户账号的子树。在 Active Directory 上请使用 `OU=People,DC=corp,DC=example,DC=org` 这类组织单元，而不是域根：从域根发起的搜索会返回 referral，任务会将其视为一次不完整的读取，于是本次运行中止，无人被停用。单次运行最多停用 200 个用户，其余由后续运行继续处理。新过滤器先用 `dry_run: true` 测试，因为过宽的过滤器会在一次运行中停用它匹配到的所有用户。`dry_run: true` 时，任务会为每个将被停用的用户记录 `LDAP sync dry_run deactivate user_id=...`，并且不写入任何内容。

同步只会停用。在目录中重新启用账号并不会重新激活对应的 LiteLLM 用户。要重新激活，需发送一条把 `active` 设为 `true` 的 SCIM 更新，这同时会解封因停用而被封锁的密钥。SCIM 端点需要企业版权限：

```bash
curl -X PATCH "$LITELLM_PROXY_URL/scim/v2/Users/<user_id>" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"], "Operations": [{"op": "replace", "path": "active", "value": true}]}'
```

从目录中删除的账号不会被停用，因为已删除的条目不再匹配任何过滤器。

## 每次运行做什么

1. 某个 worker 获取共享 Redis 任务锁。其他 worker 跳过该次尝试。
2. 在修改成员关系之前，先把选定的组和用户身份读取为目录快照。
3. 设置了 `disabled_user_filter` 时，读取已禁用账号并停用其匹配的 LiteLLM 用户。
4. 对每个有效组，先找到已有的 LiteLLM 用户，再查找精确的团队 ID。
5. 试运行时记录拟议变更。否则创建缺失的团队并对齐成员关系，保留原有角色并撤销被移除成员的团队密钥。
6. 记录结果，并保持锁直到下一次计划 cron 触发前一秒，因此同一时刻稍晚触发计划的副本会跳过。名册未变化时不会重写。

成员关系变更按团队事务化，而不是覆盖整个运行。后续失败不会撤销已提交的组。每次运行的时间预算为 `max_run_seconds`（上限为 Redis 租约的一半，确保锁总是比运行更久）。超出预算的目录读取不做任何变更。写入开始后，预算在团队之间检查，因此已开始更新的团队总会完成。剩余团队在下一次计划运行时基于当前目录状态重试。如果代理在某个团队更新期间关闭，被移除成员的密钥在 `user_api_key_cache_ttl` 过期前仍可从鉴权缓存中使用，与其他密钥删除一样。

## 成员关系与失败行为

| 场景 | 结果 |
|---|---|
| 组匹配到已有团队 ID | 对齐其名册，包括手动添加的成员。 |
| 组没有匹配的团队 | 使用团队默认值创建，并匹配已有用户。 |
| 目录用户没有 LiteLLM 账号 | 跳过该用户。从不创建账号。 |
| 用户离开成功读取的组 | 移除成员资格并删除该用户在该团队的密钥。保留用户账号与其他成员资格。 |
| 组解析不到任何 LiteLLM 用户，而其团队有成员 | 跳过该团队并记录警告。设置 `allow_empty_groups: true` 则改为移除所有成员及其团队密钥。 |
| 组从搜索结果中消失 | 保持已有团队与成员关系不变。 |
| 成员 DN 不复存在，或成功的成员搜索包含 referral | 跳过每个受影响的组并保留其名册。健康的组继续。 |
| 组 ID 缺失、为空或多值；用户有歧义；非用户成员（包括嵌套组）；ranged 成员关系 | 跳过受影响的组。健康的组继续。 |
| 目录故障、组搜索不完整、组搜索 referral、组 ID 重复，或读取目录时出现的未处理异常 | 中止快照，不应用其成员关系。 |
| 某团队的成员关系写入失败 | 保留该事务之前的状态，继续处理其他有效组。单独创建的团队可以保留。 |

只支持直接用户成员关系。Active Directory 的 ranged 成员关系响应，以及包含嵌套组或其他非用户成员的组，会被跳过而不是展开。

LDAP 访问控制可以像省略空属性那样隐藏一个属性。任务并不总能区分不可读的成员关系字段和空组，这正是解析不到用户的组不会清空已有成员团队的原因（除非设置了 `allow_empty_groups`）。在启用写入之前，验证完整的读权限和试运行输出；在修改目录访问控制或组 schema 之后，再次运行试运行。

## 设置参考

以下所有设置都位于 `general_settings.ldap_sync` 之下。

| 设置 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `false` | 调度该任务。为 true 时，URL、两个搜索 base 和组过滤器为必填。 |
| `server_url` | 空 | `ldaps://host:636`，或配合 StartTLS 的 `ldap://host:389`。不要内嵌凭据或搜索路径。 |
| `bind_dn` | `null` | 服务账号 DN。支持 `os.environ/VARIABLE`。与 `bind_password` 一起设置。 |
| `bind_password` | `null` | 服务账号密码。优先使用 `os.environ/VARIABLE`。 |
| `start_tls` | `false` | 在绑定之前把 `ldap://` 连接升级为经验证的 TLS。 |
| `ca_cert_path` | `null` | CA bundle 路径。未设置时使用系统信任库。 |
| `group_search_base` | 空 | 搜索组时所处的树位置。 |
| `group_filter` | 空 | 选择要管理的组的 LDAP 搜索过滤器。 |
| `user_search_base` | 空 | `memberUid` 用户搜索的树位置。启用时必填。 |
| `group_id_attribute` | `cn` | 与 LiteLLM 团队 ID 匹配的唯一字符串。 |
| `group_name_attribute` | `cn` | 新建团队的显示名。 |
| `member_attribute` | `member` | 包含成员 DN 的组属性（`member`、`uniqueMember`、`roleOccupant`），或 `memberUid` 值。 |
| `member_lookup_attribute` | `uid` | 用于查找 `memberUid` 值的用户属性。 |
| `user_match_attribute` | `mail` | 持有 LiteLLM 匹配身份的 LDAP 用户属性。 |
| `litellm_match_field` | `user_email` | 已有用户字段：`user_email`、`user_id` 或 `sso_user_id`。 |
| `schedule` | `"*/30 * * * *"` | 控制同步运行时机的标准 5 字段 UTC crontab 表达式，例如 `"0 1 * * *"` 表示每天 01:00 UTC。 |
| `max_run_seconds` | `600` | 单次同步运行读取与更新团队可花费的最大秒数，取值 1 到 86400。会被收敛到距下一次计划运行时间的一半，确保 Redis 锁总是比运行更久。 |
| `timeout_seconds` | `30` | LDAP 套接字/搜索超时上限，取值 1 到 120 秒。较短的 cron 间隔可能降低实际超时。 |
| `dry_run` | `false` | 只记录计划变更，不写入用户、团队、成员关系或密钥。首次运行应显式设为 true。 |
| `allow_empty_groups` | `false` | 允许解析不到任何 LiteLLM 用户的组移除已有成员团队的全部成员。默认跳过这类团队。 |
| `disabled_user_filter` | `null` | 在 `user_search_base` 下选出已禁用账号的 LDAP 过滤器，例如 Active Directory 的 `(userAccountControl:1.2.840.113556.1.4.803:=2)`。设置后，匹配到的 LiteLLM 用户会被停用，其密钥会被封锁。 |

## 管理或停止任务

配置基于 YAML，需要重启代理。没有专门的 LDAP UI、立即运行端点或运行历史表。结果与失败出现在代理常规日志的 `LDAP sync` 消息之下。在现有的 Teams UI 或 `/team/info` 中查看团队成员关系。

要停止后续同步，设置 `enabled: false` 或移除该配置块，并重启所有副本。已有团队与成员关系保持不变。这不会恢复此前运行移除的成员资格或密钥。
