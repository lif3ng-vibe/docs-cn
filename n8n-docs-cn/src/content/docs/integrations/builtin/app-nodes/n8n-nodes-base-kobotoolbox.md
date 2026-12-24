---
title: "KoboToolbox"
---


了解如何在 n8n 中使用 KoboToolbox 节点。参考技术文档，把 KoboToolbox 节点集成到你的工作流中。

用 KoboToolbox 节点自动化 KoboToolbox 中的工作，并把 KoboToolbox 与其他应用集成。n8n 内置支持丰富的 KoboToolbox 功能，包括创建、更新、删除和获取文件、表单（form）、hook 和提交记录（submission）。

本页列出 KoboToolbox 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [KoboToolbox 凭据](/integrations/builtin/credentials/kobotoolbox/)。
:::

## 操作 <a id="operations"></a>

* File
  * Create
  * Delete
  * Get
  * Get Many
* Form
  * Get
  * Get Many
    * Redeploy
* Hook
  * Get
  * Get Many
  * Logs
  * Retry All
  * Retry One
* Submission
  * Delete
  * Get
  * Get Many
  * Get Validation Status
  * Update Validation Status

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 KoboToolbox 节点的集成模板](https://n8n.io/integrations/kobotoolbox)或[搜索全部模板](https://n8n.io/workflows/)

## 选项 <a id="options"></a>

### 查询选项 <a id="query-options"></a>

Query Submission 操作支持查询选项：

* 在 **Parameters** 面板的主区域中：
  * **Start** 控制查询从哪个索引偏移量开始（以使用 API 的分页逻辑）。
  * **Limit** 设置返回记录的最大数量。注意，无论你提供什么值，API 的返回记录上限始终是 30,000 条。
* 在 **Query Options** 部分，你可以启用以下参数：
  * **Query** 允许你以 MongoDB 的 JSON 查询格式指定过滤条件。例如：`{"status": "success", "_submission_time": {"$lt": "2021-11-01T01:02:03"}}` 会查询所有 `status` 字段取值为 `success`、且提交时间早于 2021 年 11 月 1 日 01:02:03 的提交记录。
  * **Fields** 允许你指定要获取的字段列表，以减轻响应体积。
  * **Sort** 允许你以 MongoDB JSON 格式提供排序条件列表。例如，`{"status": 1, "_submission_time": -1}` 指定先按 status 升序、再按提交时间降序的排序方式。

关于这些选项的更多细节，参见 [Formhub API 文档](https://github.com/SEL-Columbia/formhub/wiki/Formhub-Access-Points-\(API\)#api-parameters)。

### 提交选项 <a id="submission-options"></a>

所有返回表单提交数据的操作都提供调整响应的选项，包括：

* 下载选项（Download options）让你可以下载每条表单提交所关联的附件（例如图片和视频），还可以选择命名模式以及要下载的文件尺寸（如果可用——通常针对图片）。
* 格式化选项（Formatting options）会执行一些重新格式化，如[关于重新格式化](#about-reformatting)所述。

#### 关于重新格式化 <a id="about-reformatting"></a>

KoboToolbox 提交数据的默认 JSON 格式有时很难处理，因为它不感知 schema，所有字段都以字符串形式返回。

此节点提供一套轻量且带主见（opinionated）的重新格式化逻辑，通过 **Reformat?** 参数启用，可用于所有返回表单提交的操作：提交查询、获取和附件下载操作。

启用后，重新格式化会：

* 按表单的分组把 JSON 重组为多级层次结构。默认情况下，问题的分组层次通过字段名中的 `/` 字符体现，例如 `Group1/Question1`。启用重新格式化后，n8n 会把它们重组为嵌套 JSON 对象 `Group1.Question1`。
* 重命名字段以去除 `_`（许多下游系统不支持该字符）。
* 把所有地理空间字段（Point、Line 和 Area 问题类型）解析为对应的标准 GeoJSON。
* 把匹配任何 **Multiselect Mask** 通配符掩码的字段拆分为数组。由于多选字段显示为以空格分隔的字符串，无法通过算法推断，所以你必须提供字段命名掩码。掩码写成以逗号分隔的列表。列表支持 `*` 通配符。
* 把匹配任何 **Number Mask** 通配符掩码的字段转换为 JSON 浮点数。

下面是一个详细的 JSON 示例：

```json
{
  "_id": 471987,
  "formhub/uuid": "189436bb09a54957bfcc798e338b54d6",
  "start": "2021-12-05T16:13:38.527+02:00",
  "end": "2021-12-05T16:15:33.407+02:00",
  "Field_Details/Field_Name": "Test Fields",
  "Field_Details/Field_Location": "-1.932914 30.078211 1421 165",
  "Field_Details/Field_Shape": "-1.932914 30.078211 1421 165;-1.933011 30.078085 0 0;-1.933257 30.078004 0 0;-1.933338 30.078197 0 0;-1.933107 30.078299 0 0;-1.932914 30.078211 1421 165",
  "Field_Details/Crops_Grown": "maize beans avocado",
  "Field_Details/Field_Size_sqm": "2300",
  "__version__": "veGcULpqP6JNFKRJbbMvMs",
  "meta/instanceID": "uuid:2356cbbe-c1fd-414d-85c8-84f33e92618a",
  "_xform_id_string": "ajXVJpBkTD5tB4Nu9QXpgm",
  "_uuid": "2356cbbe-c1fd-414d-85c8-84f33e92618a",
  "_attachments": [],
  "_status": "submitted_via_web",
  "_geolocation": [
    -1.932914,
    30.078211
  ],
  "_submission_time": "2021-12-05T14:15:44",
  "_tags": [],
  "_notes": [],
  "_validation_status": {},
  "_submitted_by": null
}
```

启用重新格式化，并为多选和数字格式设置合适的掩码（例如分别为 `Crops_*` 和 `*_sqm`）后，n8n 会将其解析为：

```json
{
  "id": 471987,
  "formhub": {
    "uuid": "189436bb09a54957bfcc798e338b54d6"
  },
  "start": "2021-12-05T16:13:38.527+02:00",
  "end": "2021-12-05T16:15:33.407+02:00",
  "Field_Details": {
    "Field_Name": "Test Fields",
    "Field_Location": {
      "lat": -1.932914,
      "lon": 30.078211
    },
    "Field_Shape": {
      "type": "polygon",
      "coordinates": [
        {
          "lat": -1.932914,
          "lon": 30.078211
        },
        {
          "lat": -1.933011,
          "lon": 30.078085
        },
        {
          "lat": -1.933257,
          "lon": 30.078004
        },
        {
          "lat": -1.933338,
          "lon": 30.078197
        },
        {
          "lat": -1.933107,
          "lon": 30.078299
        },
        {
          "lat": -1.932914,
          "lon": 30.078211
        }
      ]
    },
    "Crops_Grown": [
      "maize",
      "beans",
      "avocado"
    ],
    "Field_Size_sqm": 2300
  },
  "version": "veGcULpqP6JNFKRJbbMvMs",
  "meta": {
    "instanceID": "uuid:2356cbbe-c1fd-414d-85c8-84f33e92618a"
  },
  "xform_id_string": "ajXVJpBkTD5tB4Nu9QXpgm",
  "uuid": "2356cbbe-c1fd-414d-85c8-84f33e92618a",
  "attachments": [],
  "status": "submitted_via_web",
  "geolocation": {
    "lat": -1.932914,
    "lon": 30.078211
  },
  "submission_time": "2021-12-05T14:15:44",
  "tags": [],
  "notes": [],
  "validation_status": {},
  "submitted_by": null
}
```

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
