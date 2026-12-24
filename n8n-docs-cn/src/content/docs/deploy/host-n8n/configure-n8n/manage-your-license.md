---
title: "Manage your license"
description: "How to activate your license key."
---


How to activate your license key.

To enable certain licensed features, you must first activate your license. You can do this either through the UI or by setting environment variables.

## Add a license key using the UI <a id="add-a-license-key-using-the-ui"></a>

In your n8n instance:

1. Log in as **Admin** or **Owner**.
2. Select **Instance settings** > **Plan & usage**.
3. Select **Enter activation key**.
4. Paste in your license key.
5. Select **Activate**.

## Add a license key using an environment variable <a id="add-a-license-key-using-an-environment-variables"></a>

In your n8n configuration, set `N8N_LICENSE_ACTIVATION_KEY` to your license key. If the instance already has an activated license, this variable will have no effect.

Refer to [Environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/) to learn more about configuring n8n.

### Allowlist the license server IP addresses <a id="allowlist-the-license-server-ip-addresses"></a>

n8n uses Cloudflare to host the license server. As the specific IP addresses can change, you need to allowlist the [full range of Cloudflare IP addresses](https://www.cloudflare.com/ips/) to ensure n8n can always reach the license server.

## Add a license certificate using an environment variable

For certain use cases (for example air-gapped environments) n8n can issue a license certificate instead of a license key. A license certificate is a base64-encoded string that n8n provides.

In your n8n configuration, set `N8N_LICENSE_CERT` to the string you received from n8n:

```bash
N8N_LICENSE_CERT=<base64-encoded-license-string>
```

Set either `N8N_LICENSE_CERT` or `N8N_LICENSE_ACTIVATION_KEY`, never both.

To report usage from air-gapped instances, see [Report usage from air-gapped instances](/deploy/host-n8n/configure-n8n/report-usage-from-air-gapped-instances/).

## Request ID header

When your instance activates or renews its license, it sends an `x-request-id` header to the n8n license server.

n8n generates a random identifier for each request. It isn't derived from your license key, your instance, or your hardware, and it doesn't identify your instance across requests.

n8n uses it to match a single activation or renewal with the matching entry in the license server's logs. If you report a failed activation or renewal, this identifier makes it possible to find that exact request.

There's no setting to turn this header off.

## Install ID

:::note
**Feature availability**

The install ID is available from n8n 2.50.0.
:::

Your instance sends an install ID to the n8n license server when it activates or renews its license.

n8n generates the install ID at random the first time it starts with a new database, and stores it there. Every main and worker process that shares that database sends the same install ID. It isn't derived from your license key, your encryption key, or your hardware. You can't set it with an environment variable.

By default, n8n derives your instance ID from your encryption key, so two installs that share an encryption key also share an instance ID. They still get different install IDs. The license server stores the install ID with your license activation. n8n uses it to tell those installs apart and attribute the usage each one reports to the install that sent it.

The install ID stays the same for as long as you keep the database, so it identifies your install across activations and renewals. There's no setting to stop sending it.

## Related resources

* [Configure n8n](/deploy/host-n8n/configure-n8n/)
* [Report usage from air-gapped instances](/deploy/host-n8n/configure-n8n/report-usage-from-air-gapped-instances/)

