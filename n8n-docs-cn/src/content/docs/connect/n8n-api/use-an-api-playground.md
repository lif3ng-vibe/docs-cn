---
title: "Use an API playground"
description: "How to use an API playground to try out n8n's public REST API."
---


How to use an API playground to try out n8n's public REST API.

This documentation site provides a playground to test out calls. Self-hosted users also have access to a built-in playground hosted as part of their instance.

## Documentation playground <a id="documentation-playground"></a>

You can test API calls from this site's [endpoint reference](/connect/n8n-api/api-reference/). You need to set your server's base URL and instance name, and add an API key.

n8n uses [Scalar's](https://github.com/scalar/scalar) open source API platform to power this functionality.

:::caution
**Exposed API key and data**

Use a test API key with limited scopes and test data when using a playground. All calls from the playground are routed through Scalar's proxy servers.
:::

:::caution
**Real data**

You have access to your live data. This is useful for trying out requests. Be aware you can change or delete real data.
:::

## Built-in playground <a id="built-in-playground"></a>

:::note
**Feature availability**

The API playground is available on:

* **Self-hosted:** All editions

It isn't available on n8n Cloud.
:::

The n8n API comes with a built-in Swagger UI playground in self-hosted versions. This provides interactive documentation, where you can try out requests. The path to access the playground depends on your hosting.

n8n constructs the path from values set in your environment variables:

```shell
N8N_HOST:N8N_PORT/N8N_PATH/api/v<api-version-number>/docs
```

The API version number is `1`. There may be multiple versions available in the future.

:::caution
**Real data**

If you select **Authorize** and enter your API key in the API playground, you have access to your live data. This is useful for trying out requests. Be aware you can change or delete real data.
:::

The API includes built-in documentation about credential formats. This is available using the `credentials` endpoint:

```shell
N8N_HOST:N8N_PORT/N8N_PATH/api/v<api-version-number>/credentials/schema/{credentialTypeName}
```

:::note
**How to find `credentialTypeName`**

To find the type, download your workflow as JSON and examine it. For example, for a Google Drive node the `{credentialTypeName}` is `googleDriveOAuth2Api`:

```json
{
    ...,
    "credentials": {
        "googleDriveOAuth2Api": {
        "id": "9",
        "name": "Google Drive"
        }
    }
}
```

:::

## Related resources

* [n8n API](/connect/n8n-api/)
* [Authentication](/connect/n8n-api/authentication/)
* [Pagination](/connect/n8n-api/pagination/)
* [Idempotency](/connect/n8n-api/idempotency/)
* [Rate limits](/connect/n8n-api/rate-limits/)
* [Execution limits and usage](/connect/n8n-api/execution-limits/)
* [Endpoint reference](/connect/n8n-api/api-reference/)

