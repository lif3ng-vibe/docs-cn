# B7 anchor map — integrations/monitoring/azure-monitor.mdx

Overview | 概览 | #概览
Prerequisites | 前提条件 | #前提条件
Setup | 配置 | #配置
Option 1: Environment variables | 方式 1：环境变量 | #方式-1-环境变量
Option 2: Persistent store | 方式 2：持久化存储 | #方式-2持久化存储
Credentials | 凭据 | #凭据
1. Find the Workspace ID | 1. 查找工作区 ID | #1-查找工作区-id
2. Register an Azure AD application | 2. 注册 Azure AD 应用 | #2-注册-azure-ad-应用
3. Grant `Log Analytics Reader` on the workspace | 3. 在工作区上授予 `Log Analytics Reader` 角色 | #3-在工作区上授予-log-analytics-reader-角色
4. Obtain a bearer token (client credentials flow) | 4. 获取 bearer token（client credentials 流程） | #4-获取-bearer-tokenclient-credentials-流程
Tools | 工具 | #工具
`query_azure_monitor_logs` | `query_azure_monitor_logs`（工具名不译） | #query_azure_monitor_logs
Verify | 验证 | #验证
Troubleshooting | 故障排查 | #故障排查
Security | 安全 | #安全
Extras | 补充 | #补充
Example KQL queries | KQL 查询示例 | #kql-查询示例

> 页内锚点改写 1 处：`#security` → `#安全`（凭据第 4 节「Token rotation」引用）。
