---
title: "Deploy as an OEM integration"
description: "Overview of OEM deployment - surfacing n8n's interface inside your own product's UI under an OEM agreement."
---


Overview of OEM deployment - surfacing n8n's interface inside your own product's UI under an OEM agreement.

OEM deployment lets you embed n8n's interface in your own product, so your users build and run workflows without leaving it. It requires a separate OEM agreement and n8n branding.

:::note
**OEM agreement required**

OEM deployment of n8n requires a separate commercial agreement with n8n. [Contact n8n](mailto:license@n8n.io) for more information.
:::

n8n's OEM deployment option lets you embed and surface n8n's interface inside your own product's UI. This allows your users to build workflows, configure connections, and run workflow automation without leaving your product. n8n branding is required as part of an OEM integration.

This is distinct from [using n8n as a backend](/deploy/host-n8n/), where workflows execute behind the scenes and end users never see n8n. In that model, your product calls n8n using a webhook or the [API](/connect/n8n-api/) to trigger workflows, and n8n behaves like any other self-hosted service in your infrastructure - your users never see any n8n UI. You can use n8n as a backend on all paid plans, and under the Community license, as long as only your backend communicates with n8n and end users don't access the n8n UI or configure workflows. No separate agreement is needed. OEM deployment is only necessary when you want your users to interact with the n8n editor directly.

## In this section

* [Prerequisites](/deploy/host-n8n/deploy-as-an-oem-integration/prerequisites/): guidance on CPU, memory, and database requirements for planning your deployment.
* [Managing workflows](/deploy/host-n8n/deploy-as-an-oem-integration/manage-workflows/): patterns for managing workflows across multiple users or organizations within an embedded deployment.
* [Token exchange](/deploy/host-n8n/deploy-as-an-oem-integration/set-up-token-exchange/): authenticate users from your own identity provider through iframe SSO and call n8n APIs on their behalf.

To configure a custom workflow template library for your users, see [Configure a custom workflow templates library](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-a-custom-workflow-templates-library/). To set OAuth credentials globally so your users can authenticate without seeing or entering client secrets, see [Credential overwrites](/administer/manage-credentials/credential-overwrites/).

## Support <a id="support"></a>

Contact [n8n support](mailto:support@n8n.io) using the email provided when you signed your OEM agreement. The [community forum](https://community.n8n.io/) is also available for general questions.

## Related resources

* [Host n8n](/deploy/host-n8n/)
* [Install options](/deploy/host-n8n/install-options/)
* [Configure n8n](/deploy/host-n8n/configure-n8n/)
* [Keep n8n running](/deploy/host-n8n/keep-n8n-running/)
* [Understand the architecture](/deploy/host-n8n/understand-the-architecture/)
* [Deploy with the AI starter kit](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)
* [Compare editions](/deploy/host-n8n/community-edition-features/)

