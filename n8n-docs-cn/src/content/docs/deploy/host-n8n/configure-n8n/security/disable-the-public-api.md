---
title: "Disable the public API"
description: "Disable the n8n public REST API to prevent others from using it."
---


Disable the n8n public REST API to prevent others from using it.

The [n8n public REST API](/connect/n8n-api/) allows you to programmatically perform many of the same tasks as you can in the n8n GUI.

If you don't plan on using this API, n8n recommends disabling it to improve the security of your n8n installation.

To disable the [public REST API](/connect/n8n-api/), set the `N8N_PUBLIC_API_DISABLED` environment variable to `true`, for example:

```bash
export N8N_PUBLIC_API_DISABLED=true
```

## Disable the API playground <a id="disable-the-api-playground"></a>

To disable the [API playground](/connect/n8n-api/use-an-api-playground/), set the `N8N_PUBLIC_API_SWAGGERUI_DISABLED` environment variable to `true`, for example:

```bash
export N8N_PUBLIC_API_SWAGGERUI_DISABLED=true
```

## Related resources <a id="related-resources"></a>

* [Security](/deploy/host-n8n/configure-n8n/security/): audit, harden, and restrict a self-hosted instance.
* [Deployment environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/): more information on these environment variables.
* [Configuration](/deploy/host-n8n/configure-n8n/basic-configuration/): how to set environment variables.

