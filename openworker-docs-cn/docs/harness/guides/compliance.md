# 合规与 SIEM

合规功能会为经授权的调查人员留存智能体活动记录：哪个会话执行了动作、应用了哪项策略或检查、该动作是被允许还是被阻止，以及观察到的已提交结果是什么。合规证据有别于性能追踪（trace），也有别于模型对自身工作的解释。

## 捕获与检查

合规捕获需要主动开启。SQLite 和 PostgreSQL 会在执行事件事务中一并记录元数据。必需证据记录失败时，受保护的工作会被中止，而不是静默地产生一次未经审计的操作。

- 合规读取者（compliance reader）可以查询作用域内的元数据。
- 另有独立的 compliance-auditor 权限可以访问已接受的对话内容。
- 管理 UI 的 Safety 视图会展示发现项，而不暴露被拒绝的载荷（payload）。
- 被拒绝的模型候选不会进入已接受的历史和公开的流式输出；元数据会记录该检查、版本、结果和原因。

## 导出与保留

可选的 SIEM 导出器以稳定的事件 ID 和持久化检查点交付元数据批次。交付为至少一次（at-least-once）：接收方应对 ID 去重，并且只有在完整接收该批次之后才确认。重试导出绝不会重试智能体的工具操作。

请设置保留期限与待处理事件上限。背压（backpressure）可以在阻止新工作的同时，让完成/取消证据和导出继续排空。查询过期与物理删除是彼此独立的；需要物理移除过期元数据时，请调度受信任的维护 API。待处理的导出会保持受保护状态，不会被删除。

## 外部安全检查

钩子（hook）可以在受保护步骤之前，把选定的上下文发送给外部扫描器。Prisma AIRS 适配器为实验性功能；在依赖它之前，请先针对你的租户（tenant）与扫描配置（profile）加以验证。不要把外部扫描器等同于审计日志，也不要隐式上传整个对话。

参见[护栏](guardrails.md)与[可观测性](observability.md)。本功能提供的是可审计性，而非监管认证，也不是能抵御数据库管理员的防篡改存储。法律保全（legal hold）与不可变归档是另外的工作。

## 配置捕获与交付

```typescript
const page = await session.complianceActivity({ limit: 100 });
const next = await session.complianceActivity({ after: page.nextAfter, limit: 100 });
const health = await session.complianceDeliveryHealth();
```

服务提供以下端点：

- `GET /v1/compliance/sessions/{id}/activities?after=0&limit=100`
- `GET /v1/compliance/sessions/{id}/delivery`
- `GET /v1/compliance/sessions/{id}/content?after=0`，需具备单独的内容权限。

`compliance_reader` 只能读取元数据；`compliance_auditor` 还可以读取已接受的对话内容。两者都保持各自的会话作用域。一般观察者访问不会被授予合规权限。成功的合规读取会记入安全审计。管理 UI 的管理员 Safety 标签页只使用元数据；浏览器代理不会暴露内容端点。

在宿主二进制文件中启用可选的导出器，然后配置一个 sink（接收端）：

```typescript
const harness = await Harness.start({
  compliance: { retentionDays: 30, maxPendingEvents: 10000 },
  complianceSinks: [{
    name: "security-events-v1",
    endpoint: "https://siem.example.com/openworker/events",
    credentialEnv: "SIEM_TOKEN",
  }],
});
```

只有指名的那个凭据会被受信任的子进程继承。该端点接收的是带稳定逐事件 ID 的元数据活动 JSON 批次。接收方只有在持久化接收完该批次之后才应返回 2xx。HTTP 成功即确认一个批次；超时/连接中断会以相同的 ID 重试交付。更改目的地需要新的 sink 版本。没有重定向，也不会自动重试工具操作。请在失败接收方的待处理积压变得过大之前将其恢复。所配置的阈值会阻止新的轮次/模型/工具准入，同时允许完成/取消证据和导出继续排空。

元数据的保留独立于规范对话存储（canonical conversation storage）。过期元数据不会出现在查询分页中；受信任的维护操作可以将其删除。已登记且未确认的导出记录会保留到交付完成为止。这不是法律保全，也不是不可变归档，更无法防范拥有特权的数据库管理员。

## 预览外部扫描器策略

在集群管理 UI 中，以管理员身份打开 **Compliance → Policy rollouts**。为现有的应用 ID 和已安装的扫描器添加一条 rollout（策略下发）。选择 **Shadow**，扫描器会按其面向生产的扫描配置运行，并把阻止判定记录为 **Would have blocked**。应用可以越过该检查继续执行。其他已强制执行的策略仍然生效。集群的 **Forbidden** 设置具有更高优先级。

可以使用 **Review decisions** 查看最近七天的记录。**Alerted** 表示扫描器标记了该内容并返回了放行动作。**Shadow check unavailable** 表示该检查未能返回判定。这两种发现都不计入实际的阻止。目录与证据导出会记录元数据，包括策略版本。与会话关联的判定可以从对应的会话或轮次中打开。

准备好之后，编辑该 rollout 并选择 **Enforce**。同一扫描器和扫描配置的判定将从下一个受影响的操作开始生效，包括已打开的会话在内。不可用的强制检查会按该阶段正常的必需检查行为处理。**Use cluster policy** 会移除该应用的覆盖设置。该 rollout 在两种模式下都使用扫描器已配置的文本边界。

服务配置 API 将这些覆盖表示为 `appCheckModes`，先按应用 ID、再按集成 ID 作为键。例如 `{"app_finance":{"content-scanner":"shadow"}}` 会为名为 `content-scanner` 的已安装检查设置一条 rollout。请通过带修订版校验的 `PUT /v1/configuration` 端点更新它。
