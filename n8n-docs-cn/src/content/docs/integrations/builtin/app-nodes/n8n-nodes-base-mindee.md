---
title: "Mindee"
---


Learn how to use the Mindee node in n8n. Follow technical documentation to integrate Mindee node into your workflows.

Use the Mindee node to automate work in Mindee, and integrate Mindee with other applications. n8n has built-in support for a wide range of Mindee features, including data extraction, document classification, and raw text extraction.

:::note
**Credentials**

Refer to [Mindee credentials](/integrations/builtin/credentials/mindee/) for guidance on setting up authentication.
:::

## Operations <a id="operations"></a>

All operations use one of your Mindee models. You must create a model on the Mindee platform before using it in n8n.

Parameters common to all operations:

* **Document Source**: The file to process. It can be a binary file or a URL:
  * **Input Data Field Name**: Select the field containing the file data, from the previous node.
  * **Document URL**: Enter the URL of the document. It must use HTTPS.
* **Model ID**: Select a model from the list or enter a custom model ID.

Options common to all operations:

* **Polling Timeout (Seconds)**: How long to wait for Mindee to finish processing the document. It defaults to 180 seconds. The minimum is 5 seconds.

### Data Extraction

Extract data from documents using any Mindee extraction model. You can use a model created either from a template or from scratch.

The returned fields depend on the model. Refer to your Data Schema for the fields and their types.

**Data Extraction** options:

* **Enable Confidence Scores**: Improve extraction precision and accuracy. Add a confidence score to each extracted field.
* **Enable Polygons (Location Data)**: Add the polygon coordinates of each extracted field to the response.
* **Enable RAG**: Enhance extraction accuracy with Retrieval-Augmented Generation using your own documents.
* **Enable Raw Text**: Extract the raw text of the document.

Each option defaults to **Use Model Default**, which uses the setting on your Mindee model. Choose **Enabled** or **Disabled** to override it for this node.

Some options may consume additional credits. Check the model's [Credit Cost](https://docs.mindee.com/models/pricing) page on the platform.

### Document Classification

Attribute a class to a given document.

Each file processed will return a single class.

### Document Crop Operation

Identify the borders of documents on each page and match each document to a category.

Each document identified contains its class, coordinates and 0-based page number.

### Document Split Operation

Split a multi-page source file into separate documents and associate a class to each one.

Each document identified contains its class and 0-based page range. The first number is the first page, the second is the last page.

### Document Raw Text Reading (OCR)

Extract the raw text from each page of a document using OCR.

## Using Mindee V1

:::caution
It's [no longer possible](https://docs.mindee.com/v1/get-started/setup-your-account) to create new Mindee V1 accounts.
:::

If you still have access to the [Mindee V1 platform](https://platform.mindee.com/), Mindee nodes created before n8n 2.50.0 or 3.4.0 (node versions 1–3) keep working with these resources: **Invoice** (Predict) and **Receipt** (Predict). New Mindee nodes use the V2 API only.

## Templates and examples <a id="templates-and-examples"></a>

[Browse Mindee node documentation integration templates](https://n8n.io/integrations/mindee) or [search all templates](https://n8n.io/workflows/)

### What to do if your operation isn't supported <a id="what-to-do-if-your-operation-isnt-supported"></a>

If this node doesn't support the operation you want to do, you can use the [HTTP Request node](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) to call the service's API.

You can use the credential you created for this service in the HTTP Request node:

1. In the HTTP Request node, select **Authentication** > **Predefined Credential Type**.
2. Select the service you want to connect to.
3. Select your credential.

Refer to [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/) for more information.

