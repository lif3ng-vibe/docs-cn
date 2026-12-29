// 自动生成：node scripts/import-n8n.mjs — llms.txt 层级 1:1 镜像侧边栏。
// 页面条目不带 label（Starlight 自动取各页 frontmatter title，译文随批次生效）。
// 组 label 中文走 scripts/group-labels.json（键 = 目录路径或板块名），未覆盖回退英文。
import { readFileSync } from 'node:fs';

let overrides = {};
try {
  overrides = JSON.parse(readFileSync(new URL('./scripts/group-labels.json', import.meta.url), 'utf8'));
} catch {}

export function labelFor(key, en) {
  return overrides[key] ?? en;
}

export const sidebar = [
  {
    label: labelFor("__section__Get started", "Get started"),
    items: [
      { slug: 'choose-how-to-use-n8n' },
      { slug: 'build-your-first-workflow' },
      { slug: 'build-your-first-agent' },
      { slug: 'learning-paths' },
      { slug: 'key-concept-glossary' },
      { slug: 'enterprise-hub' },
    ],
  },
  {
    label: labelFor("__section__Deploy", "Deploy"),
    items: [
      { slug: 'deploy/readme' },
      {
        label: labelFor("deploy/use-n8n-cloud", "Use n8n Cloud"),
        items: [
          { slug: 'deploy/use-n8n-cloud/start-your-free-trial' },
          { slug: 'deploy/use-n8n-cloud/use-the-cloud-console' },
          { slug: 'deploy/use-n8n-cloud/update-your-version' },
          {
            label: labelFor("deploy/use-n8n-cloud/configure-cloud", "Configure Cloud"),
            items: [
              { slug: 'deploy/use-n8n-cloud/configure-cloud/set-your-timezone' },
              { slug: 'deploy/use-n8n-cloud/configure-cloud/find-your-ip-addresses' },
              { slug: 'deploy/use-n8n-cloud/configure-cloud/manage-your-data' },
              { slug: 'deploy/use-n8n-cloud/configure-cloud/change-instance-ownership-or-username' },
            ],
          },
          { slug: 'deploy/use-n8n-cloud/understand-concurrency' },
          {
            label: labelFor("deploy/use-n8n-cloud/gateway-credits", "Gateway credits"),
            items: [
              { slug: 'deploy/use-n8n-cloud/gateway-credits/top-up-gateway-credits' },
              { slug: 'deploy/use-n8n-cloud/gateway-credits/track-gateway-credit-spend' },
            ],
          },
          {
            label: labelFor("deploy/use-n8n-cloud/assistant-credits", "Assistant credits"),
            items: [
              { slug: 'deploy/use-n8n-cloud/assistant-credits/top-up-assistant-credits' },
              { slug: 'deploy/use-n8n-cloud/assistant-credits/track-assistant-credit-spend' },
            ],
          },
          { slug: 'deploy/use-n8n-cloud/download-workflows' },
        ],
      },
      {
        label: labelFor("deploy/host-n8n", "Host n8n"),
        items: [
          {
            label: labelFor("deploy/host-n8n/install-options", "Install options"),
            items: [
              { slug: 'deploy/host-n8n/install-options/one-line-setup' },
              { slug: 'deploy/host-n8n/install-options/install-using-docker-compose' },
              { slug: 'deploy/host-n8n/install-options/install-with-npm' },
              { slug: 'deploy/host-n8n/install-options/install-with-docker' },
              {
                label: labelFor("deploy/host-n8n/install-options/install-with-helm", "Install with Helm"),
                items: [
                  { slug: 'deploy/host-n8n/install-options/install-with-helm/upgrade-to-helm-chart-20' },
                ],
              },
              {
                label: labelFor("deploy/host-n8n/install-options/use-a-cloud-provider", "Use a cloud provider"),
                items: [
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws' },
                  {
                    label: labelFor("deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform", "Deploy to AWS with Terraform"),
                    items: [
                      { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance' },
                      { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability' },
                      { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws' },
                      { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure' },
                      { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/maintain-and-tear-down' },
                    ],
                  },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure-with-terraform' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-gcp-with-terraform' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc' },
                  { slug: 'deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose' },
                ],
              },
              { slug: 'deploy/host-n8n/install-options/production-requirements' },
            ],
          },
          {
            label: labelFor("deploy/host-n8n/configure-n8n", "Configure n8n"),
            items: [
              {
                label: labelFor("deploy/host-n8n/configure-n8n/basic-configuration", "Basic configuration"),
                items: [
                  {
                    label: labelFor("deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables", "Use environment variables"),
                    items: [
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ai-assistant' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/apps' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/credentials' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/database' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/expression-engine' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-hooks' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-secrets' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/insights' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/license' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/queue-mode' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/source-control' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/sso' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ssrf-protection' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/user-management-and-2fa' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/workflows' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/workflow-history' },
                    ],
                  },
                  {
                    label: labelFor("deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples", "Configuration examples"),
                    items: [
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/isolate-n8n' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-the-base-url' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-custom-ssl-certificate-authorities' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-workflow-timeouts' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/specify-custom-nodes-location' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-modules-in-code-node' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-the-timezone' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/specify-user-folder-path' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-prometheus-metrics' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/pre-configure-microsoft-oauth-credentials' },
                      { slug: 'deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-a-custom-workflow-templates-library' },
                    ],
                  },
                ],
              },
              { slug: 'deploy/host-n8n/configure-n8n/choose-n8ns-database' },
              { slug: 'deploy/host-n8n/configure-n8n/external-hooks' },
              { slug: 'deploy/host-n8n/configure-n8n/use-the-command-line' },
              { slug: 'deploy/host-n8n/configure-n8n/user-management' },
              { slug: 'deploy/host-n8n/configure-n8n/change-instance-owner-email' },
              { slug: 'deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables' },
              { slug: 'deploy/host-n8n/configure-n8n/set-up-task-runners' },
              { slug: 'deploy/host-n8n/configure-n8n/expression-engines' },
              { slug: 'deploy/host-n8n/configure-n8n/durable-scheduler' },
              { slug: 'deploy/host-n8n/configure-n8n/system-tasks' },
              { slug: 'deploy/host-n8n/configure-n8n/set-up-n8n-assistant' },
              { slug: 'deploy/host-n8n/configure-n8n/set-up-apps' },
              { slug: 'deploy/host-n8n/configure-n8n/deploy-n8n-in-canvas-only-mode' },
              { slug: 'deploy/host-n8n/configure-n8n/manage-your-license' },
              { slug: 'deploy/host-n8n/configure-n8n/report-usage-from-air-gapped-instances' },
              {
                label: labelFor("deploy/host-n8n/configure-n8n/security", "Security"),
                items: [
                  { slug: 'deploy/host-n8n/configure-n8n/security/security-checklist' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/manage-security-policies' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/set-up-ssl' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/configure-sso' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/run-security-audits' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/disable-the-public-api' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/control-telemetry' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/block-specific-nodes' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/harden-task-runners' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/verify-user-emails' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/enable-ssrf-protection' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/rotate-encryption-keys' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/decrypt-oauth-20-tokens-with-jwe' },
                  { slug: 'deploy/host-n8n/configure-n8n/security/redact-execution-data' },
                ],
              },
              {
                label: labelFor("deploy/host-n8n/configure-n8n/scaling", "Scaling"),
                items: [
                  { slug: 'deploy/host-n8n/configure-n8n/scaling/measure-performance' },
                  { slug: 'deploy/host-n8n/configure-n8n/scaling/enable-queue-mode' },
                  { slug: 'deploy/host-n8n/configure-n8n/scaling/control-concurrency' },
                  { slug: 'deploy/host-n8n/configure-n8n/scaling/manage-execution-data' },
                  { slug: 'deploy/host-n8n/configure-n8n/scaling/handle-binary-data' },
                  { slug: 'deploy/host-n8n/configure-n8n/scaling/use-external-storage' },
                  { slug: 'deploy/host-n8n/configure-n8n/scaling/fix-memory-issues' },
                ],
              },
            ],
          },
          {
            label: labelFor("deploy/host-n8n/keep-n8n-running", "Keep n8n running"),
            items: [
              { slug: 'deploy/host-n8n/keep-n8n-running/set-up-logging' },
              { slug: 'deploy/host-n8n/keep-n8n-running/monitor-n8n' },
              { slug: 'deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts' },
              { slug: 'deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana' },
              { slug: 'deploy/host-n8n/keep-n8n-running/backup-and-restore' },
              { slug: 'deploy/host-n8n/keep-n8n-running/update-n8n' },
              {
                label: labelFor("deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry", "Trace executions with OpenTelemetry"),
                items: [
                  { slug: 'deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing' },
                  { slug: 'deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports' },
                  { slug: 'deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context' },
                  { slug: 'deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes' },
                  { slug: 'deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference' },
                  { slug: 'deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing' },
                ],
              },
            ],
          },
          {
            label: labelFor("deploy/host-n8n/understand-the-architecture", "Understand the architecture"),
            items: [
              { slug: 'deploy/host-n8n/understand-the-architecture/how-n8n-works' },
              { slug: 'deploy/host-n8n/understand-the-architecture/understand-the-database' },
            ],
          },
          {
            label: labelFor("deploy/host-n8n/deploy-as-an-oem-integration", "Deploy as an OEM integration"),
            items: [
              { slug: 'deploy/host-n8n/deploy-as-an-oem-integration/prerequisites' },
              { slug: 'deploy/host-n8n/deploy-as-an-oem-integration/manage-workflows' },
              { slug: 'deploy/host-n8n/deploy-as-an-oem-integration/set-up-token-exchange' },
            ],
          },
          { slug: 'deploy/host-n8n/deploy-with-the-ai-starter-kit' },
          { slug: 'deploy/host-n8n/community-edition-features' },
        ],
      },
    ],
  },
  {
    label: labelFor("__section__Build", "Build"),
    items: [
      { slug: 'build/readme' },
      {
        label: labelFor("build/understand-workflows", "Understand workflows"),
        items: [
          {
            label: labelFor("build/understand-workflows/workflow-components", "Workflow components"),
            items: [
              { slug: 'build/understand-workflows/workflow-components/work-with-nodes' },
              { slug: 'build/understand-workflows/workflow-components/connect-nodes-together' },
              { slug: 'build/understand-workflows/workflow-components/canvas-groups' },
              { slug: 'build/understand-workflows/workflow-components/add-notes-and-documentation' },
              { slug: 'build/understand-workflows/workflow-components/find-your-workflow-id' },
            ],
          },
          {
            label: labelFor("build/understand-workflows/understand-executions", "Understand executions"),
            items: [
              { slug: 'build/understand-workflows/understand-executions/types-of-executions' },
              { slug: 'build/understand-workflows/understand-executions/understand-dirty-nodes' },
              { slug: 'build/understand-workflows/understand-executions/debug-executions' },
              { slug: 'build/understand-workflows/understand-executions/view-executions-for-a-single-workflow' },
              { slug: 'build/understand-workflows/understand-executions/view-all-executions' },
              { slug: 'build/understand-workflows/understand-executions/customize-executions-data' },
              { slug: 'build/understand-workflows/understand-executions/stream-real-time-responses' },
            ],
          },
          { slug: 'build/understand-workflows/create-and-run-workflows' },
          { slug: 'build/understand-workflows/save-and-publish-workflows' },
          { slug: 'build/understand-workflows/create-and-edit-credentials' },
          { slug: 'build/understand-workflows/use-gateway-credits' },
        ],
      },
      {
        label: labelFor("build/build-and-manage-agents", "Build and manage agents"),
        items: [
          { slug: 'build/build-and-manage-agents/guardrails-and-approvals' },
          {
            label: labelFor("build/build-and-manage-agents/microsoft-teams", "Connect an agent to Microsoft Teams"),
            items: [
              { slug: 'build/build-and-manage-agents/microsoft-teams/set-up-the-teams-channel' },
              { slug: 'build/build-and-manage-agents/microsoft-teams/manage-the-teams-channel' },
            ],
          },
          {
            label: labelFor("build/build-and-manage-agents/whatsapp", "Connect an agent to WhatsApp"),
            items: [
              { slug: 'build/build-and-manage-agents/whatsapp/set-up-the-whatsapp-channel' },
              { slug: 'build/build-and-manage-agents/whatsapp/manage-the-whatsapp-channel' },
            ],
          },
          {
            label: labelFor("build/build-and-manage-agents/api", "Connect an agent to your app with the API channel"),
            items: [
              { slug: 'build/build-and-manage-agents/api/set-up-the-api-channel' },
              { slug: 'build/build-and-manage-agents/api/manage-the-api-channel' },
            ],
          },
        ],
      },
      {
        label: labelFor("build/build-apps", "Build apps"),
        items: [
          { slug: 'build/build-apps/create-and-edit-an-app' },
          { slug: 'build/build-apps/connect-workflows-data-tables-and-agents' },
          { slug: 'build/build-apps/publish-and-share-an-app' },
          { slug: 'build/build-apps/app-limits-and-troubleshooting' },
        ],
      },
      {
        label: labelFor("build/ways-of-building-workflows", "Ways of building workflows"),
        items: [
          {
            label: labelFor("build/ways-of-building-workflows/n8n-assistant", "Use n8n Assistant"),
            items: [
              { slug: 'build/ways-of-building-workflows/n8n-assistant/browser-use' },
              { slug: 'build/ways-of-building-workflows/n8n-assistant/virtual-browser' },
            ],
          },
          { slug: 'build/ways-of-building-workflows/connect-to-n8n-mcp-server' },
          { slug: 'build/ways-of-building-workflows/use-templates' },
          { slug: 'build/ways-of-building-workflows/ai-workflow-builder' },
          { slug: 'build/ways-of-building-workflows/use-the-ai-assistant' },
          { slug: 'build/ways-of-building-workflows/chat-hub' },
        ],
      },
      {
        label: labelFor("build/manage-workflows", "Manage workflows"),
        items: [
          { slug: 'build/manage-workflows/configure-workflow-settings' },
          { slug: 'build/manage-workflows/tag-workflows' },
          { slug: 'build/manage-workflows/favorite-items' },
          { slug: 'build/manage-workflows/view-change-history' },
          { slug: 'build/manage-workflows/workflow-reviews' },
          { slug: 'build/manage-workflows/self-healing-workflows' },
          { slug: 'build/manage-workflows/export-and-import' },
          {
            label: labelFor("build/manage-workflows/n8n-packages", "n8n packages"),
            items: [
              { slug: 'build/manage-workflows/n8n-packages/package-format' },
              { slug: 'build/manage-workflows/n8n-packages/export-a-package' },
              { slug: 'build/manage-workflows/n8n-packages/import-a-package' },
              { slug: 'build/manage-workflows/n8n-packages/how-import-works' },
              { slug: 'build/manage-workflows/n8n-packages/limits-and-permissions' },
            ],
          },
          { slug: 'build/manage-workflows/share-with-others' },
        ],
      },
      {
        label: labelFor("build/flow-logic", "Flow logic"),
        items: [
          { slug: 'build/flow-logic/split-with-conditionals' },
          { slug: 'build/flow-logic/merge-data' },
          { slug: 'build/flow-logic/loop' },
          { slug: 'build/flow-logic/wait' },
          { slug: 'build/flow-logic/break-workflows-into-smaller-parts' },
          { slug: 'build/flow-logic/convert-to-sub-workflows' },
          { slug: 'build/flow-logic/handle-errors-gracefully' },
          { slug: 'build/flow-logic/understand-execution-order' },
        ],
      },
      {
        label: labelFor("build/work-with-data", "Work with data"),
        items: [
          { slug: 'build/work-with-data/understand-n8ns-data-structure' },
          { slug: 'build/work-with-data/expressions-versus-data-nodes' },
          {
            label: labelFor("build/work-with-data/reference-data", "Reference data"),
            items: [
              { slug: 'build/work-with-data/reference-data/use-the-ui-mapper' },
              { slug: 'build/work-with-data/reference-data/reference-previous-nodes' },
              {
                label: labelFor("build/work-with-data/reference-data/link-data-items", "Link data items"),
                items: [
                  { slug: 'build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows' },
                  { slug: 'build/work-with-data/reference-data/link-data-items/accessing-linked-items-in-the-code-node' },
                  { slug: 'build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node' },
                  { slug: 'build/work-with-data/reference-data/link-data-items/item-linking-errors' },
                  { slug: 'build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators' },
                ],
              },
            ],
          },
          {
            label: labelFor("build/work-with-data/transform-data", "Transform data"),
            items: [
              { slug: 'build/work-with-data/transform-data/approaches-for-transforming-data' },
              { slug: 'build/work-with-data/transform-data/expressions-for-data-transformation' },
              {
                label: labelFor("build/work-with-data/transform-data/expression-reference", "Expression reference"),
                items: [
                  { slug: 'build/work-with-data/transform-data/expression-reference/array' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/binaryfile' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/boolean' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/customdata' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/date' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/datetime' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/execdata' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/httpresponse' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/item' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/nodeinputdata' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/nodeoutputdata' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/number' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/object' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/prevnodedata' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/root' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/string' },
                  { slug: 'build/work-with-data/transform-data/expression-reference/workflowdata' },
                ],
              },
            ],
          },
          { slug: 'build/work-with-data/filter-out-unwanted-data' },
          { slug: 'build/work-with-data/pin-and-mock-data' },
          {
            label: labelFor("build/work-with-data/handle-special-data-types", "Handle special data types"),
            items: [
              { slug: 'build/work-with-data/handle-special-data-types/work-with-files-and-images' },
              { slug: 'build/work-with-data/handle-special-data-types/work-with-dates-and-times' },
              { slug: 'build/work-with-data/handle-special-data-types/query-json-data' },
            ],
          },
          { slug: 'build/work-with-data/data-tables' },
        ],
      },
      {
        label: labelFor("build/code-in-n8n", "Code in n8n"),
        items: [
          { slug: 'build/code-in-n8n/using-the-code-node' },
          { slug: 'build/code-in-n8n/get-coding-help-from-ai' },
          {
            label: labelFor("build/code-in-n8n/use-built-in-shortcuts", "Use built-in shortcuts"),
            items: [
              { slug: 'build/code-in-n8n/use-built-in-shortcuts/jmespath' },
              { slug: 'build/code-in-n8n/use-built-in-shortcuts/http-node' },
              { slug: 'build/code-in-n8n/use-built-in-shortcuts/langchain-code-node' },
              { slug: 'build/code-in-n8n/use-built-in-shortcuts/n8n-metadata' },
            ],
          },
          { slug: 'build/code-in-n8n/define-custom-variables' },
          {
            label: labelFor("build/code-in-n8n/cookbook", "Cookbook"),
            items: [
              {
                label: labelFor("build/code-in-n8n/cookbook/built-in-methods-and-variables-examples", "Built-in methods and variables examples"),
                items: [
                  { slug: 'build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/execution' },
                  { slug: 'build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/getworkflowstaticdata' },
                  { slug: 'build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/node-name--all' },
                  { slug: 'build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/vars' },
                ],
              },
              {
                label: labelFor("build/code-in-n8n/cookbook/code-node", "Code node"),
                items: [
                  { slug: 'build/code-in-n8n/cookbook/code-node/get-number-of-items-returned-by-last-node' },
                  { slug: 'build/code-in-n8n/cookbook/code-node/get-the-binary-data-buffer' },
                  { slug: 'build/code-in-n8n/cookbook/code-node/output-to-the-browser-console' },
                ],
              },
              {
                label: labelFor("build/code-in-n8n/cookbook/http-request-node", "HTTP Request node"),
                items: [
                  { slug: 'build/code-in-n8n/cookbook/http-request-node/pagination' },
                ],
              },
            ],
          },
        ],
      },
      {
        label: labelFor("build/integrate-ai", "Integrate AI"),
        items: [
          { slug: 'build/integrate-ai/mcp-servers' },
          { slug: 'build/integrate-ai/build-custom-mcp-servers' },
          {
            label: labelFor("build/integrate-ai/understand-ai-components", "Understand AI components"),
            items: [
              { slug: 'build/integrate-ai/understand-ai-components/what-chains-do' },
              { slug: 'build/integrate-ai/understand-ai-components/what-agents-do' },
              { slug: 'build/integrate-ai/understand-ai-components/how-memory-works' },
              { slug: 'build/integrate-ai/understand-ai-components/how-tools-work' },
              { slug: 'build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors' },
              { slug: 'build/integrate-ai/understand-ai-components/retrieve-relevant-context' },
              { slug: 'build/integrate-ai/understand-ai-components/agents-vs-chains' },
            ],
          },
          { slug: 'build/integrate-ai/langchain-in-n8n' },
          {
            label: labelFor("build/integrate-ai/test-and-improve-ai-workflows", "Test and improve AI workflows"),
            items: [
              { slug: 'build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test' },
              { slug: 'build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations' },
              { slug: 'build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality' },
              { slug: 'build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues' },
            ],
          },
          {
            label: labelFor("build/integrate-ai/ai-examples", "AI examples"),
            items: [
              { slug: 'build/integrate-ai/ai-examples/use-google-sheets-as-a-data-source' },
              { slug: 'build/integrate-ai/ai-examples/call-apis' },
              { slug: 'build/integrate-ai/ai-examples/use-website-content' },
              { slug: 'build/integrate-ai/ai-examples/human-in-the-loop-for-tools' },
              { slug: 'build/integrate-ai/ai-examples/set-a-human-fallback-for-ai-workflows' },
              { slug: 'build/integrate-ai/ai-examples/use-ai-for-parameters' },
            ],
          },
        ],
      },
      {
        label: labelFor("build/agentic-context-management", "Agentic context management"),
        items: [
          { slug: 'build/agentic-context-management/preferences' },
          { slug: 'build/agentic-context-management/skills' },
          { slug: 'build/agentic-context-management/collections' },
        ],
      },
      { slug: 'build/keyboard-shortcuts' },
    ],
  },
  {
    label: labelFor("__section__Nodes", "Nodes"),
    items: [
    ],
  },
  {
    label: labelFor("__section__Connect", "Connect"),
    items: [
      { slug: 'connect/readme' },
      {
        label: labelFor("connect/n8n-api", "n8n API"),
        items: [
          { slug: 'connect/n8n-api/authentication' },
          { slug: 'connect/n8n-api/pagination' },
          { slug: 'connect/n8n-api/idempotency' },
          { slug: 'connect/n8n-api/rate-limits' },
          { slug: 'connect/n8n-api/execution-limits' },
          { slug: 'connect/n8n-api/use-an-api-playground' },
          { slug: 'connect/n8n-api/api-reference' },
          {
            label: labelFor("connect/n8n-api/access-and-organization", "Access and organization"),
            items: [
              { slug: 'connect/n8n-api/access-and-organization/projects' },
              { slug: 'connect/n8n-api/access-and-organization/roles' },
              { slug: 'connect/n8n-api/access-and-organization/role-mapping-rules' },
              { slug: 'connect/n8n-api/access-and-organization/users' },
            ],
          },
          {
            label: labelFor("connect/n8n-api/build-and-run", "Build and run"),
            items: [
              { slug: 'connect/n8n-api/build-and-run/agents' },
              { slug: 'connect/n8n-api/build-and-run/ai-preferences' },
              { slug: 'connect/n8n-api/build-and-run/credentials' },
              { slug: 'connect/n8n-api/build-and-run/data-tables' },
              { slug: 'connect/n8n-api/build-and-run/evaluations' },
              { slug: 'connect/n8n-api/build-and-run/executions' },
              { slug: 'connect/n8n-api/build-and-run/folders' },
              { slug: 'connect/n8n-api/build-and-run/skills' },
              { slug: 'connect/n8n-api/build-and-run/tags' },
              { slug: 'connect/n8n-api/build-and-run/variables' },
              { slug: 'connect/n8n-api/build-and-run/workflows' },
            ],
          },
          {
            label: labelFor("connect/n8n-api/instance-operations", "Instance operations"),
            items: [
              { slug: 'connect/n8n-api/instance-operations/audit' },
              { slug: 'connect/n8n-api/instance-operations/community-packages' },
              { slug: 'connect/n8n-api/instance-operations/discover' },
              { slug: 'connect/n8n-api/instance-operations/insights' },
              { slug: 'connect/n8n-api/instance-operations/n8n-packages' },
              { slug: 'connect/n8n-api/instance-operations/promotions' },
              { slug: 'connect/n8n-api/instance-operations/source-control' },
            ],
          },
          {
            label: labelFor("connect/n8n-api/instance-settings", "Instance settings"),
            items: [
              { slug: 'connect/n8n-api/instance-settings/credential-type-policy' },
              { slug: 'connect/n8n-api/instance-settings/execution-limits' },
              { slug: 'connect/n8n-api/instance-settings/log-streaming' },
              { slug: 'connect/n8n-api/instance-settings/node-type-policy' },
              { slug: 'connect/n8n-api/instance-settings/security-policy' },
              { slug: 'connect/n8n-api/instance-settings/settings-ldap' },
              { slug: 'connect/n8n-api/instance-settings/settings-otel' },
              { slug: 'connect/n8n-api/instance-settings/settings-rate-limits' },
              { slug: 'connect/n8n-api/instance-settings/settings-sso-oidc' },
              { slug: 'connect/n8n-api/instance-settings/settings-sso-saml' },
            ],
          },
          { slug: 'connect/n8n-api/models' },
        ],
      },
      { slug: 'connect/n8n-cli' },
      {
        label: labelFor("connect/workflow-sdk", "Workflow SDK"),
        items: [
          { slug: 'connect/workflow-sdk/quickstart' },
          { slug: 'connect/workflow-sdk/build-with-ai' },
        ],
      },
      {
        label: labelFor("connect/connect-to-n8n-mcp-server", "Connect to n8n MCP server"),
        items: [
          { slug: 'connect/connect-to-n8n-mcp-server/mcp-client-examples' },
          { slug: 'connect/connect-to-n8n-mcp-server/mcp-server-tools-reference' },
        ],
      },
      { slug: 'connect/connect-to-n8n-docs-mcp-server' },
      {
        label: labelFor("connect/create-nodes", "Create nodes"),
        items: [
          { slug: 'connect/create-nodes/overview' },
          {
            label: labelFor("connect/create-nodes/plan-your-node", "Plan your node"),
            items: [
              { slug: 'connect/create-nodes/plan-your-node/choose-a-node-type' },
              { slug: 'connect/create-nodes/plan-your-node/choose-a-node-building-style' },
              { slug: 'connect/create-nodes/plan-your-node/node-ui-design' },
              { slug: 'connect/create-nodes/plan-your-node/choose-node-file-structure' },
            ],
          },
          {
            label: labelFor("connect/create-nodes/build-your-node", "Build your node"),
            items: [
              { slug: 'connect/create-nodes/build-your-node/set-up-your-development-environment' },
              { slug: 'connect/create-nodes/build-your-node/using-the-n8n-node-tool' },
              { slug: 'connect/create-nodes/build-your-node/tutorial-build-a-declarative-style-node' },
              { slug: 'connect/create-nodes/build-your-node/tutorial-build-a-programmatic-style-node' },
              {
                label: labelFor("connect/create-nodes/build-your-node/reference", "Reference"),
                items: [
                  { slug: 'connect/create-nodes/build-your-node/reference/node-ui-elements' },
                  { slug: 'connect/create-nodes/build-your-node/reference/code-standards' },
                  { slug: 'connect/create-nodes/build-your-node/reference/error-handling' },
                  { slug: 'connect/create-nodes/build-your-node/reference/versioning' },
                  {
                    label: labelFor("connect/create-nodes/build-your-node/reference/base-files", "Base files"),
                    items: [
                      { slug: 'connect/create-nodes/build-your-node/reference/base-files/structure' },
                      { slug: 'connect/create-nodes/build-your-node/reference/base-files/standard-parameters' },
                      { slug: 'connect/create-nodes/build-your-node/reference/base-files/declarative-style-parameters' },
                      { slug: 'connect/create-nodes/build-your-node/reference/base-files/programmatic-style-parameters' },
                      { slug: 'connect/create-nodes/build-your-node/reference/base-files/programmatic-style-execute-method' },
                    ],
                  },
                  { slug: 'connect/create-nodes/build-your-node/reference/codex-files' },
                  { slug: 'connect/create-nodes/build-your-node/reference/credentials-files' },
                  { slug: 'connect/create-nodes/build-your-node/reference/http-request-helpers' },
                  { slug: 'connect/create-nodes/build-your-node/reference/item-linking' },
                  { slug: 'connect/create-nodes/build-your-node/reference/ux-guidelines' },
                  { slug: 'connect/create-nodes/build-your-node/reference/verification-guidelines' },
                ],
              },
            ],
          },
          {
            label: labelFor("connect/create-nodes/test-your-node", "Test your node"),
            items: [
              { slug: 'connect/create-nodes/test-your-node/run-your-node-locally' },
              { slug: 'connect/create-nodes/test-your-node/node-linter' },
              { slug: 'connect/create-nodes/test-your-node/troubleshooting' },
            ],
          },
          {
            label: labelFor("connect/create-nodes/deploy-your-node", "Deploy your node"),
            items: [
              { slug: 'connect/create-nodes/deploy-your-node/submit-community-nodes' },
              { slug: 'connect/create-nodes/deploy-your-node/install-private-nodes' },
            ],
          },
        ],
      },
    ],
  },
  {
    label: labelFor("__section__Administer", "Administer"),
    items: [
      { slug: 'administer/readme' },
      { slug: 'administer/understand-feature-availability' },
      {
        label: labelFor("administer/manage-users-and-access", "Manage users and access"),
        items: [
          {
            label: labelFor("administer/manage-users-and-access/manage-users", "Manage users"),
            items: [
              { slug: 'administer/manage-users-and-access/manage-users/set-up-user-management' },
              { slug: 'administer/manage-users-and-access/manage-users/add-and-remove-users' },
            ],
          },
          {
            label: labelFor("administer/manage-users-and-access/organize-work-in-projects", "Organize work in projects"),
            items: [
              { slug: 'administer/manage-users-and-access/organize-work-in-projects/create-and-manage-projects' },
              { slug: 'administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials' },
            ],
          },
          {
            label: labelFor("administer/manage-users-and-access/set-permissions-and-roles-rbac", "Set permissions and roles (RBAC)"),
            items: [
              { slug: 'administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles' },
              { slug: 'administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles' },
              { slug: 'administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles' },
              { slug: 'administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles' },
            ],
          },
          {
            label: labelFor("administer/manage-users-and-access/verify-user-identity", "Verify user identity"),
            items: [
              { slug: 'administer/manage-users-and-access/verify-user-identity/require-two-factor-auth' },
              { slug: 'administer/manage-users-and-access/verify-user-identity/connect-ldap' },
              {
                label: labelFor("administer/manage-users-and-access/verify-user-identity/use-saml", "Use SAML"),
                items: [
                  { slug: 'administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml' },
                  { slug: 'administer/manage-users-and-access/verify-user-identity/use-saml/manage-users-with-saml' },
                  { slug: 'administer/manage-users-and-access/verify-user-identity/use-saml/set-up-okta-workforce-identity-saml' },
                  { slug: 'administer/manage-users-and-access/verify-user-identity/use-saml/set-up-azure-ad-saml' },
                  { slug: 'administer/manage-users-and-access/verify-user-identity/use-saml/troubleshoot-saml' },
                ],
              },
              {
                label: labelFor("administer/manage-users-and-access/verify-user-identity/use-oidc", "Use OIDC"),
                items: [
                  { slug: 'administer/manage-users-and-access/verify-user-identity/use-oidc/set-up-oidc' },
                  { slug: 'administer/manage-users-and-access/verify-user-identity/use-oidc/troubleshoot-oidc' },
                ],
              },
              { slug: 'administer/manage-users-and-access/verify-user-identity/provision-users-with-scim' },
            ],
          },
          { slug: 'administer/manage-users-and-access/follow-best-practices' },
        ],
      },
      {
        label: labelFor("administer/policies-and-limits", "Set policies and limits"),
        items: [
          {
            label: labelFor("administer/policies-and-limits/control-node-availability", "Node and credential policies"),
            items: [
              { slug: 'administer/policies-and-limits/control-node-availability/node-type-policies' },
              { slug: 'administer/policies-and-limits/control-node-availability/credential-type-policies' },
              { slug: 'administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui' },
              { slug: 'administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui' },
              { slug: 'administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api' },
            ],
          },
          { slug: 'administer/policies-and-limits/limit-workflow-executions' },
        ],
      },
      {
        label: labelFor("administer/environments", "Environments"),
        items: [
          { slug: 'administer/environments/plan-your-environments' },
          { slug: 'administer/environments/first-promotion' },
          { slug: 'administer/environments/promote-changes' },
          { slug: 'administer/environments/apply-changes' },
          { slug: 'administer/environments/protect-a-production-instance' },
          { slug: 'administer/environments/promotion-reviews' },
          { slug: 'administer/environments/promotion-permissions' },
          {
            label: labelFor("administer/environments/git-based-promotion", "Git-based promotion"),
            items: [
              { slug: 'administer/environments/git-based-promotion/generic-git' },
              { slug: 'administer/environments/git-based-promotion/gitlab' },
            ],
          },
          { slug: 'administer/environments/known-limitations' },
          { slug: 'administer/environments/upgrade-from-environments-classic' },
        ],
      },
      {
        label: labelFor("administer/use-source-control-and-environments", "Environments (Classic)"),
        items: [
          { slug: 'administer/use-source-control-and-environments/understand-source-control' },
          { slug: 'administer/use-source-control-and-environments/work-with-environments' },
          { slug: 'administer/use-source-control-and-environments/use-git-in-n8n' },
          { slug: 'administer/use-source-control-and-environments/choose-branching-patterns' },
          { slug: 'administer/use-source-control-and-environments/set-up-source-control' },
          { slug: 'administer/use-source-control-and-environments/push-and-pull-changes' },
          { slug: 'administer/use-source-control-and-environments/compare-versions' },
          { slug: 'administer/use-source-control-and-environments/move-work-between-environments' },
          { slug: 'administer/use-source-control-and-environments/use-environments-via-api' },
          { slug: 'administer/use-source-control-and-environments/tutorial-create-environments-with-source-control' },
        ],
      },
      {
        label: labelFor("administer/manage-credentials", "Manage credentials"),
        items: [
          { slug: 'administer/manage-credentials/share-credentials-securely' },
          { slug: 'administer/manage-credentials/use-personal-credentials-in-projects' },
          { slug: 'administer/manage-credentials/end-user-credentials' },
          { slug: 'administer/manage-credentials/credential-overwrites' },
          { slug: 'administer/manage-credentials/use-external-secret-stores' },
          { slug: 'administer/manage-credentials/automatic-oauth-client-registration' },
        ],
      },
      {
        label: labelFor("administer/observe-and-log", "Observe and log"),
        items: [
          { slug: 'administer/observe-and-log/track-usage-with-insights' },
          { slug: 'administer/observe-and-log/stream-logs-to-external-systems' },
        ],
      },
    ],
  },
  {
    label: labelFor("__section__Contribute", "Contribute"),
    items: [
      { slug: 'contribute/contribute-to-n8n' },
      {
        label: labelFor("contribute/contribution-guide-for-n8n-docs", "Contribution guide for n8n Docs"),
        items: [
          { slug: 'contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs' },
          { slug: 'contribute/contribution-guide-for-n8n-docs/terminology' },
          { slug: 'contribute/contribution-guide-for-n8n-docs/agent-friendly-docs' },
        ],
      },
      {
        label: labelFor("contribute/create-templates", "Create workflow templates"),
        items: [
          { slug: 'contribute/create-templates/submission-guidelines' },
          { slug: 'contribute/create-templates/sticky-note-guidelines' },
          { slug: 'contribute/create-templates/workflow-template-ideas' },
        ],
      },
      { slug: 'contribute/where-to-get-help' },
    ],
  },
  {
    label: labelFor("__section__Privacy and security", "Privacy and security"),
    items: [
      { slug: 'privacy-and-security/privacy' },
      { slug: 'privacy-and-security/incident-response' },
      { slug: 'privacy-and-security/what-you-can-do' },
    ],
  },
  {
    label: labelFor("__section__Changelog", "Changelog"),
    items: [
      { slug: 'changelog/readme' },
      { slug: 'changelog/release-notes' },
      { slug: 'changelog/release-notes-2-x' },
      { slug: 'changelog/release-notes-1-x' },
      { slug: 'changelog/release-notes-0-x' },
      { slug: 'changelog/v30-breaking-changes' },
      { slug: 'changelog/v30-migration-tool' },
      { slug: 'changelog/v20-breaking-changes' },
      { slug: 'changelog/v20-migration-tool' },
      { slug: 'changelog/v10-migration-guide' },
    ],
  },
  {
    label: labelFor("__section__n8n Community license", "n8n Community license"),
    items: [
      {
        label: labelFor("n8n-community-license/community-license", "Community license"),
        items: [
          { slug: 'n8n-community-license/community-license/license-faq' },
        ],
      },
    ],
  },
  // 集成节点参考页子树（按目录自动生成）
  { label: labelFor('__dir__integrations', 'Integrations'), collapsed: true, items: [{ autogenerate: { directory: 'integrations' } }] },
];
