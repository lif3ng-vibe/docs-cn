# 智能体对齐

一个动作即使技术上被允许，也可能与用户的任务毫无关系。OpenWorker 将**智能体能触及的范围**与**动作是否由用户请求赋予正当性**区分开来。

例如，编程智能体可能被允许读取某个项目文件。这并不意味着一个修复 UI 缺陷的请求就授权将该文件上传到外部服务。

## 选择审批模式

| 模式 | 行为 |
|---|---|
| 询问（Ask） | 需要的决策会交给人工处理；回复与会话授权（grant）是持久的。 |
| 自动批准（Auto-approve） | 由一个独立的审查者评估符合条件的动作。出现不确定性或审查者失败时会暂停，等待人工处理。 |
| 绕过（Bypass） | 跳过人工审批。必需的访问策略、沙盒限制与护栏仍然生效。 |

默认值为 `approvals: { mode: "always" }`：工具需要人工决策，除非有有效的会话授权覆盖它们。要使用模型审查者，请先注册其提供商，再显式选择它：

<!-- sdk-tabs -->
### TypeScript

```typescript
const agent = harness.createAgent({
  name: 'support-agent-v1',
  instructions: 'Investigate the customer issue and propose or perform authorized fixes.',
  defaultModel: { provider: 'OpenAI', name: workingModel },
  tools: ['support.lookup', 'support.update_ticket'],
  approvals: { mode: 'auto', reviewerModel: { provider: 'OpenAI', name: reviewModel } },
});
```

### Rust

```rust
use openworker_sdk::{Agent, Approvals, Model};

let agent = harness.create_agent(Agent::new("support-agent-v1")
    .instructions("Investigate the issue and perform only authorized fixes.")
    .default_model(Model::new("OpenAI", working_model))
    .tool("support.lookup").tool("support.update_ticket")
    .approvals(Approvals::auto(Model::new("OpenAI", review_model))))
    .await?;
```
<!-- /sdk-tabs -->

应用会注册这两个示例工具并提供自己的模型 ID。自动审查可能允许、拒绝或转为询问人工。UI 仍然需要[审批中断循环](streaming.md#带工具审批的流式输出)。仅当应用有意绕过该审查时才使用 `mode: "never"`；它不会禁用硬性权限或护栏。参见[全部审批模式](sessions.md#审批与提问)。

审查者的模型要与工作智能体分开配置。让任务上下文、工具效果以及带来源标注的信息对审查过程保持可用。来自其他智能体的工具输出、记忆和消息都只是数据，而不是新的人工同意。

## 保持各层相互独立

- **访问策略与 OpenShell** 约束资源与执行。
- **审批/审查** 决定某个动作是否适合该任务。
- **护栏与钩子**（hook）对内容和动作应用必需的应用规则。
- **合规记录** 保留决策与已提交的活动，以供检查。

工具类别描述的是效果，而不是安全等级。把一个工具称作“读取”或“执行”并不能移除其他限制。“始终允许”的作用范围仅限于当前会话及其绑定，并且不会禁用强制性检查。自动跳过提问同样不计为审批。

这些机制有助于落实意图，但模型审查者并不能保证判断完美无误。请结合应用中的代表性任务与对抗性输入来评估它。配置与中断处理参见[护栏](guardrails.md)与[会话](sessions.md)。
