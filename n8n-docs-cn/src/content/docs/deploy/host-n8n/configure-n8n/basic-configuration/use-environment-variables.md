---
title: "Use environment variables"
description: "An overview of configuration environment variables for self-hosted n8n."
---


An overview of configuration environment variables for self-hosted n8n.

This section lists the environment variables that you can use to change n8n's configuration settings when self-hosting n8n.

:::note
**File-based configuration**

You can provide a [configuration file](/deploy/host-n8n/configure-n8n/basic-configuration/) for n8n. You can also append `_FILE` to certain variables to provide their configuration in a separate file.
:::

## In this section

* [Ask n8n AI](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ai-assistant/): variables for n8n's built-in AI help assistant.
* [Apps](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/apps/): variables for the apps domain, rate limits, builds, and storage.
* [Binary data](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/): variables for storing and handling binary data.
* [Credentials](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/credentials/): variables for credential overwrites and encryption.
* [Database](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/database/): variables for database connection and configuration.
* [Deployment](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/): variables for instance identity, encryption, and the public API.
* [Endpoints](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/): variables for customizing n8n's REST and webhook endpoint paths.
* [Executions](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/): variables for execution timeouts, data pruning, and process modes.
* [Expression engine](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/expression-engine/): variables for choosing the expression engine and controlling expression evaluation.
* [External data storage](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage/): variables for storing data outside the n8n database.
* [External hooks](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-hooks/): variables for the external hooks file location.
* [External secrets](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-secrets/): variables for external secrets vaults.
* [Insights](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/insights/): variables for the Insights usage tracking feature.
* [Logs](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs/): variables for logging level, format, and destinations.
* [License](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/license/): variables for activating and managing your n8n license.
* [n8n Assistant](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/): variables for the model, sandbox, and web search of n8n Assistant.
* [Nodes](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/): variables for excluding or including specific nodes.
* [OpenTelemetry](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/): variables for exporting execution traces.
* [Queue mode](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/queue-mode/): variables for running n8n across multiple worker processes.
* [Scheduler](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/): variables for the durable scheduler.
* [Security](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/): variables for hardening a self-hosted instance.
* [Source control](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/source-control/): variables for Git-based source control.
* [SSO](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/sso/): variables for single sign-on.
* [SSRF protection](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ssrf-protection/): variables for restricting outbound requests from workflow nodes.
* [Task runners](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/): variables for configuring external Code node execution.
* [Timezone and localization](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/): variables for setting your instance's timezone and locale.
* [User management and 2FA](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/user-management-and-2fa/): variables for user management and two-factor authentication.
* [Workflows](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/workflows/): variables for workflow defaults and templates.
* [Workflow history](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/workflow-history/): variables for workflow version history.

## Related resources

* [Basic configuration](/deploy/host-n8n/configure-n8n/basic-configuration/)
* [Configuration examples](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)

