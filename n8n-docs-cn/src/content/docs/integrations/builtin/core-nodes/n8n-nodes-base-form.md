---
title: "n8n Form"
---


本文档介绍 n8n（一个工作流自动化平台）中的 n8n Form 节点，包含使用指引与示例链接。

用 n8n Form 节点创建面向用户的多步骤表单。你可以在中间加入其他节点，用自定义逻辑处理用户输入。工作流必须以 [n8n Form Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/)开头。

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/integrations/builtin/core-nodes/n8n-nodes-base.form/mutually-exclusive-branching.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "name": "Form with mutually exclusive branching",
  "nodes": [
    {
      "parameters": {
        "formTitle": "Form with mutually exclusive branching",
        "formDescription": "This form contains branches, but only one branch will ever be executed.",
        "formFields": {
          "values": [
            {
              "fieldLabel": "Would you recommend this site?",
              "fieldType": "dropdown",
              "fieldOptions": {
                "values": [
                  {
                    "option": "Yes"
                  },
                  {
                    "option": "No"
                  }
                ]
              },
              "requiredField": true
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.formTrigger",
      "typeVersion": 2.2,
      "position": [
        0,
        0
      ],
      "id": "1adce353-28c9-48b8-8326-c1f41d9311fd",
      "name": "On form submission",
      "webhookId": "d869b846-111d-4f53-96e4-2c4a533d9ed6"
    },
    {
      "parameters": {
        "rules": {
          "values": [
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "leftValue": "={{ $json['Would you recommend this site?'] }}",
                    "rightValue": "Yes",
                    "operator": {
                      "type": "string",
                      "operation": "equals"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Yes"
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "1dd9b1f5-6f48-4182-ae04-f47c37e3fa98",
                    "leftValue": "={{ $json['Would you recommend this site?'] }}",
                    "rightValue": "No",
                    "operator": {
                      "type": "string",
                      "operation": "equals",
                      "name": "filter.operator.equals"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "No"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.switch",
      "typeVersion": 3.2,
      "position": [
        220,
        0
      ],
      "id": "c0d3e3f1-76c5-4bac-8382-c3d70a57ee8a",
      "name": "Switch"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "What can we do to improve?",
              "fieldType": "textarea"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        440,
        200
      ],
      "id": "615cf27a-658c-43be-aff9-c5fda8a04c51",
      "name": "If not recommended",
      "webhookId": "3579ba77-7ba2-4a97-8a29-a228aac297d5"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for your review!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        660,
        -200
      ],
      "id": "13423b3f-0380-429d-92bf-460cc8b409a3",
      "name": "Thanks for the review",
      "webhookId": "bce3f77b-3005-4989-bd61-b9c5ff19e59e"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for your feedback",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        660,
        200
      ],
      "id": "0848a392-41f2-47e8-be17-124fef3d9a63",
      "name": "Thanks for the feedback",
      "webhookId": "8b1a34e2-aa24-4c12-841c-79f6491cb779"
    },
    {
      "parameters": {
        "content": "## Form with mutually exclusive branching\nThis form contains a branch where only one of the two paths will execute, depending on your selections.",
        "width": 380
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        -160,
        -260
      ],
      "typeVersion": 1,
      "id": "57c5e1cd-7dda-4bfb-8bfa-8c9f91110249",
      "name": "Sticky Note"
    },
    {
      "parameters": {
        "content": "This Switch node determines which branch will execute.\n\nThe switch uses data from a dropdown field with single selection enforced, so only one path will execute.",
        "color": 5
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        440,
        0
      ],
      "typeVersion": 1,
      "id": "9bde0398-7021-4ec6-b950-d836979c973b",
      "name": "Sticky Note1"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "Leave your review below",
              "fieldType": "textarea"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        440,
        -200
      ],
      "id": "9956a49e-964d-4269-910f-28ad8393548e",
      "name": "If recommended",
      "webhookId": "f8298b40-1f61-465b-b228-30a659075f30"
    }
  ],
  "pinData": {},
  "connections": {
    "On form submission": {
      "main": [
        [
          {
            "node": "Switch",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Switch": {
      "main": [
        [
          {
            "node": "If recommended",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "If not recommended",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "If not recommended": {
      "main": [
        [
          {
            "node": "Thanks for the feedback",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "If recommended": {
      "main": [
        [
          {
            "node": "Thanks for the review",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  },
  "active": false,
  "settings": {
    "executionOrder": "v1"
  },
  "versionId": "6797e22c-1b2b-421a-b16d-869f636d0790",
  "meta": {
    "instanceId": "1f94e052868811125a74dc63385a38f60e7a14ab6e00497af83e8b68412ec251"
  },
  "id": "DCotkGqkv0VfT6QT",
  "tags": []
}
```


## 设置节点 <a id="setting-up-the-node"></a>

### 用查询参数设置默认选中值 <a id="set-default-selections-with-query-parameters"></a>

你可以在 [n8n Form Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/)提供的初始 URL 上使用[查询参数](https://en.wikipedia.org/wiki/Query_string#Web_forms)来设置字段的初始值。发送到 n8n Form Trigger 节点 URL 的同一组查询参数，会被表单中的每个页面收到。

:::note
**仅限生产环境**

查询参数只在使用生产模式的表单时可用。在测试模式下，n8n 不会用查询参数填充字段值。
:::

使用查询参数时，请对包含特殊字符的字段名或值进行[百分号编码](https://en.wikipedia.org/wiki/Percent-encoding)。这能保证 n8n 对这些字段使用设定的初始值。你可以用 [URL Encode/Decode](https://www.url-encode-decode.com/) 这类工具，以百分号编码格式化查询参数。

举个例子，假设你有一个表单，属性如下：

* Production URL：`https://my-account.n8n.cloud/form/my-form`
* 字段：
  * `name`：`Jane Doe`
  * `email`：`jane.doe@example.com`

配合查询参数和百分号编码，你可以用下面的 URL 把字段的初始值设为上述数据：

```
https://my-account.n8n.cloud/form/my-form?email=jane.doe%40example.com&name=Jane%20Doe
```

这里，百分号编码把 @ 符号（`@`）替换为字符串 `%40`，把空格字符替换为字符串 `%20`。无论这些字段出现在表单的哪一页，这都会设置它们的初始值。

### 显示自定义 HTML <a id="displaying-custom-html"></a>

在表单中添加一个 **Custom HTML** 字段，即可在表单上显示自定义 HTML。它会提供一个 **HTML** 输入框，你可以在其中插入任意 HTML 代码，作为表单页面的一部分显示。

你可以用 HTML 字段丰富表单页面，比如加入链接、图片、视频等。n8n 会把内容与其他表单字段一起，按正常文档流渲染。

由于自定义 HTML 内容是只读的，这些字段默认不会包含在表单输出数据中。要把原始 HTML 内容包含在节点输出中，请用 **Element Name** 字段为数据指定名称。

HTML 字段不支持 `<script>`、`<style>` 或 `<input>` 元素。

如果你使用 [Form Ending](#form-ending) 页面类型，可以把 **On n8n Form Submission** 参数选为 **Show Text**，从而完全自定义发送给用户的最终页面（包括使用 `<script>`、`<style>` 和 `<input>` 元素）。

### 包含隐藏字段 <a id="including-hidden-fields"></a>

可以在表单中加入不向用户显示的字段。当你想向表单传入不需要用户交互输入的额外数据时，这很有用。

要添加不会出现在表单上的字段，请使用 **Hidden Field** 表单元素。在那里你可以定义 **Field Name**，并可选地填写 **Field Value** 提供默认值。

提供表单时，你可以用[查询参数](#set-default-selections-with-query-parameters)为隐藏字段传值。

### 用 JSON 定义表单 <a id="defining-the-form-using-json"></a>

用 **Define Form** > **Using JSON**，以 [JSON 对象数组](/build/work-with-data/understand-n8ns-data-structure/)定义表单字段。每个对象用以下键的组合定义单个字段：

* `fieldLabel`：显示在渲染后的表单中输入框上方的标签。
* `fieldName`：在 Form 节点输出中使用的字段名，也是在表达式中引用该字段所用的名称。
* `fieldType`：可选 `checkbox`、`date`、`dropdown`、`email`、`file`、`hiddenField`、`html`、`number`、`password`、`radio`、`text` 或 `textarea`。
  * 使用 `date` 可在表单中加入日期选择器。日期格式化的更多信息参见 [Date and time with Luxon](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/)。
  * 使用 `dropdown` 时，用 `fieldOptions` 设置选项（参考下方示例）。默认情况下，下拉框为单选。要改为多选，把 `multiselect` 设为 `true`。你也可以改用 `checkbox` 或 `radio` 搭配 `fieldOptions`。
  * 使用 `file` 时，把 `multipleFiles` 设为 `true` 可允许用户选择多个文件。要定义允许的文件类型，把 `acceptFileTypes` 设为一个包含逗号分隔文件扩展名列表的字符串（参考下方示例）。
  * 使用 `hiddenField` 可在表单中加入隐藏字段。更多信息参见[包含隐藏字段](#including-hidden-fields)。
  * 使用 `html` 可在表单上显示自定义 HTML。更多信息参见[显示自定义 HTML](#displaying-custom-html)。
* `placeholder`：为字段指定 placeholder 数据。除 `dropdown`、`checkbox`、`radio`、`date` 和 `file` 外，所有 `fieldType` 都可以使用。
* `defaultValue`：指定在表单元素中预填或预选的值。除 `password`、`html`、`hiddenField` 和 `file` 外，所有 `fieldType` 都可以使用。
* `requiredField`：要求用户必须在表单中完成此字段。

下面的示例 JSON 展示了所需的总体格式和可用的键：

```javascript
// Use the "requiredField" key on any field to mark it as mandatory
// Use the "placeholder" key to specify placeholder data for all fields
// except 'dropdown', 'checkbox', 'radio', 'date' and 'file'
// Use the "defaultValue" key to pre-fill a form field or pre-select a 
// value in 'checkbox', 'radio' or 'dropdown' fields

[
  {
    "fieldLabel": "Date Field",
    "fieldType": "date",
    "formatDate": "mm/dd/yyyy", // how to format received date in n8n
    "requiredField": true
  },
  {
    "fieldLabel": "Dropdown Options",
    "fieldType": "dropdown",
    "fieldOptions": {
      "values": [
        {
          "option": "option 1"
        },
        {
          "option": "option 2"
        }
      ]
    },
    "defaultValue": "option 1",
    "requiredField": true
  },
  {
    "fieldLabel": "Multiselect",
    "fieldType": "dropdown",
    "fieldOptions": {
      "values": [
        {
          "option": "option 1"
        },
        {
          "option": "option 2"
        }
      ]
    },
    "multiselect": true // setting to true allows multi-select
  },
  {
    "fieldLabel": "Email",
    "fieldType": "email",
    "placeholder": "me@mail.com"
  },
  {
    "fieldLabel": "File",
    "fieldType": "file",
    "multipleFiles": true, // setting to true allows multiple files selection
    "acceptFileTypes": ".jpg, .png" // allowed file types
  },
  {
    "fieldLabel": "Number",
    "fieldType": "number"
  },
  {
    "fieldLabel": "Password",
    "fieldType": "password"
  },
  {
    // "fieldType": "text" can be omitted since it's the default type
    "fieldLabel": "Text"
  },
  {
    "fieldLabel": "Textarea",
    "fieldType": "textarea",
    "defaultValue": "Lorem ipsum."
  },
  {
    "fieldType": "html",
    "elementName": "content", // Optional field. It can be used to include the html in the output.
    "html": "<div>Custom element</div>"
  },
  {
    "fieldLabel": "Checkboxes",
    "fieldType": "checkbox",
    "fieldOptions": {
      "values": [
        {
          "option": "option 1"
        },
        {
          "option": "option 2"
        }
      ]
    },
    "defaultValue": ["option 1", "option 2"]
  },
  {
    "fieldLabel": "Radio",
    "fieldType": "radio",
    "fieldOptions": {
      "values": [
        {
          "option": "option 1"
        },
        {
          "option": "option 2"
        }
      ]
    }
  },
  {
    "fieldLabel": "hidden label",
    "fieldType": "hiddenField",
    "fieldValue": "extra form data"
  }
]
```

### Form Ending <a id="form-ending"></a>

用 **Form Ending** 页面类型结束表单，可以显示完成页、把用户重定向到某个 URL，或显示自定义 HTML 或文本。即使 n8n 执行的[多个分支](#forms-with-branches)中包含多个 Form Ending 节点，每次执行也只显示一个 Form Ending 页面。

使用 **On n8n Form Submission** 时，可在以下选项中选择：

* **Show Completion Screen**：向用户显示最终界面，确认他们已提交表单。
  * 填写 **Completion Title** 来设置表单上的 `h1` 标题。
  * n8n 会把 **Completion Message** 显示为表单上主 `h1` 标题下方的副标题。用 `\n` 或 `<br>` 添加换行。
  * 选择 **Add option** 并填写 **Completion Page Title**，设置浏览器标签页中的页面标题。
* **Redirect to URL**：表单完成后把用户重定向到指定的 URL。
  * 在 **URL** 字段中填写用户完成表单后要重定向到的页面。
* **Show Text**：显示由任意纯文本和 HTML 定义的最终页面。
  * 在 **Text** 字段中填写你想显示的 HTML 或纯文本内容。
* **Return Binary File**：完成时返回一个二进制文件。
  * 填写 **Completion Title** 来设置表单上的 `h1` 标题。
  * n8n 会把 **Completion Message** 显示为表单上主 `h1` 标题下方的副标题。用 `\n` 或 `<br>` 添加换行。
  * 提供包含要返回给用户的二进制文件的 **Input Data Field Name**。

### 含分支的表单 <a id="forms-with-branches"></a>

n8n Form 节点只要收到来自上一个节点的数据，就会执行并显示其关联的表单页面。用 n8n 构建表单时，为避免混淆，理解分支发生时表单的行为非常重要。

#### 互斥分支的工作流 <a id="workflows-with-mutually-exclusive-branches"></a>

包含互斥分支的表单工作流会按预期工作。n8n 会根据提交的数据和你设定的条件执行单个分支。执行过程中，n8n 会显示该分支中的每个页面，最后以一个 **Form Ending** 页面类型的 n8n Form 节点结束。

这个工作流演示了互斥分支。每个选择只能执行单个分支。

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/integrations/builtin/core-nodes/n8n-nodes-base.form/mutually-exclusive-branching.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "name": "Form with mutually exclusive branching",
  "nodes": [
    {
      "parameters": {
        "formTitle": "Form with mutually exclusive branching",
        "formDescription": "This form contains branches, but only one branch will ever be executed.",
        "formFields": {
          "values": [
            {
              "fieldLabel": "Would you recommend this site?",
              "fieldType": "dropdown",
              "fieldOptions": {
                "values": [
                  {
                    "option": "Yes"
                  },
                  {
                    "option": "No"
                  }
                ]
              },
              "requiredField": true
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.formTrigger",
      "typeVersion": 2.2,
      "position": [
        0,
        0
      ],
      "id": "1adce353-28c9-48b8-8326-c1f41d9311fd",
      "name": "On form submission",
      "webhookId": "d869b846-111d-4f53-96e4-2c4a533d9ed6"
    },
    {
      "parameters": {
        "rules": {
          "values": [
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "leftValue": "={{ $json['Would you recommend this site?'] }}",
                    "rightValue": "Yes",
                    "operator": {
                      "type": "string",
                      "operation": "equals"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Yes"
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "1dd9b1f5-6f48-4182-ae04-f47c37e3fa98",
                    "leftValue": "={{ $json['Would you recommend this site?'] }}",
                    "rightValue": "No",
                    "operator": {
                      "type": "string",
                      "operation": "equals",
                      "name": "filter.operator.equals"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "No"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.switch",
      "typeVersion": 3.2,
      "position": [
        220,
        0
      ],
      "id": "c0d3e3f1-76c5-4bac-8382-c3d70a57ee8a",
      "name": "Switch"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "What can we do to improve?",
              "fieldType": "textarea"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        440,
        200
      ],
      "id": "615cf27a-658c-43be-aff9-c5fda8a04c51",
      "name": "If not recommended",
      "webhookId": "3579ba77-7ba2-4a97-8a29-a228aac297d5"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for your review!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        660,
        -200
      ],
      "id": "13423b3f-0380-429d-92bf-460cc8b409a3",
      "name": "Thanks for the review",
      "webhookId": "bce3f77b-3005-4989-bd61-b9c5ff19e59e"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for your feedback",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        660,
        200
      ],
      "id": "0848a392-41f2-47e8-be17-124fef3d9a63",
      "name": "Thanks for the feedback",
      "webhookId": "8b1a34e2-aa24-4c12-841c-79f6491cb779"
    },
    {
      "parameters": {
        "content": "## Form with mutually exclusive branching\nThis form contains a branch where only one of the two paths will execute, depending on your selections.",
        "width": 380
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        -160,
        -260
      ],
      "typeVersion": 1,
      "id": "57c5e1cd-7dda-4bfb-8bfa-8c9f91110249",
      "name": "Sticky Note"
    },
    {
      "parameters": {
        "content": "This Switch node determines which branch will execute.\n\nThe switch uses data from a dropdown field with single selection enforced, so only one path will execute.",
        "color": 5
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        440,
        0
      ],
      "typeVersion": 1,
      "id": "9bde0398-7021-4ec6-b950-d836979c973b",
      "name": "Sticky Note1"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "Leave your review below",
              "fieldType": "textarea"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        440,
        -200
      ],
      "id": "9956a49e-964d-4269-910f-28ad8393548e",
      "name": "If recommended",
      "webhookId": "f8298b40-1f61-465b-b228-30a659075f30"
    }
  ],
  "pinData": {},
  "connections": {
    "On form submission": {
      "main": [
        [
          {
            "node": "Switch",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Switch": {
      "main": [
        [
          {
            "node": "If recommended",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "If not recommended",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "If not recommended": {
      "main": [
        [
          {
            "node": "Thanks for the feedback",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "If recommended": {
      "main": [
        [
          {
            "node": "Thanks for the review",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  },
  "active": false,
  "settings": {
    "executionOrder": "v1"
  },
  "versionId": "6797e22c-1b2b-421a-b16d-869f636d0790",
  "meta": {
    "instanceId": "1f94e052868811125a74dc63385a38f60e7a14ab6e00497af83e8b68412ec251"
  },
  "id": "DCotkGqkv0VfT6QT",
  "tags": []
}
```


#### 可能执行多个分支的工作流 <a id="workflows-that-may-execute-multiple-branches"></a>

同时向多个分支发送数据的表单工作流需要更多小心。当一次执行中有多个分支收到数据时（例如来自 [switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/) 节点），n8n 会[依次](/build/flow-logic/understand-execution-order/)执行每个收到数据的分支。到达一个分支的末尾后，执行会移动到下一个有数据的分支。

每次执行中，n8n 只执行一个 **Form Ending** 类型的 n8n Form 节点。当表单工作流的多个分支收到数据时，n8n 会忽略除与最终分支关联的那个之外的所有 Form Ending 节点。

这个工作流在一次执行中可能执行不止一个分支。这里 n8n 会依次执行所有有效分支。这会影响 n8n 执行哪些 n8n Form 节点（尤其是显示哪个 **Form Ending** 节点）：

**可导入的工作流模板**：[在 n8n 模板库查看](https://raw.githubusercontent.com/n8n-io/n8n-docs/refs/heads/main/docs/_workflows/integrations/builtin/core-nodes/n8n-nodes-base.form/multiple-branch-execution.json)，或复制下方 JSON 后在 n8n 画布粘贴导入：

```json
{
  "name": "Form that can execute multiple branches",
  "nodes": [
    {
      "parameters": {
        "formTitle": "Form that may execute multiple branches",
        "formDescription": "This form contains multiple branches. Depending on the user's responses, more than one branch may execute sequentially.",
        "formFields": {
          "values": [
            {
              "fieldLabel": "What are your favorite film genres",
              "fieldType": "dropdown",
              "fieldOptions": {
                "values": [
                  {
                    "option": "Documentary"
                  },
                  {
                    "option": "Action"
                  },
                  {
                    "option": "Romance"
                  },
                  {
                    "option": "Comedy"
                  },
                  {
                    "option": "Drama"
                  }
                ]
              },
              "multiselect": true,
              "requiredField": true
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.formTrigger",
      "typeVersion": 2.2,
      "position": [
        -300,
        60
      ],
      "id": "ad3f0e0a-a1e9-4504-8711-508bd29bd745",
      "name": "On form submission",
      "webhookId": "b3e1c86f-ae45-421e-9045-f19873b7a73e"
    },
    {
      "parameters": {
        "rules": {
          "values": [
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "e3d995dd-d555-4e7a-b744-a3434ed602ad",
                    "leftValue": "={{ $json['What are your favorite film genres'] }}",
                    "rightValue": "Documentary",
                    "operator": {
                      "type": "array",
                      "operation": "contains",
                      "rightType": "any"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Documentary"
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "ae94981b-1273-4830-ac2a-991bb25f41d8",
                    "leftValue": "={{ $json['What are your favorite film genres'] }}",
                    "rightValue": "Action",
                    "operator": {
                      "type": "array",
                      "operation": "contains",
                      "rightType": "any"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Action"
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "b9545089-4054-484d-9e6c-98f4872e7e9e",
                    "leftValue": "={{ $json['What are your favorite film genres'] }}",
                    "rightValue": "Romance",
                    "operator": {
                      "type": "array",
                      "operation": "contains",
                      "rightType": "any"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Romance"
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "71ae5a41-0927-40e3-a583-e569bcebfd1f",
                    "leftValue": "={{ $json['What are your favorite film genres'] }}",
                    "rightValue": "Comedy",
                    "operator": {
                      "type": "array",
                      "operation": "contains",
                      "rightType": "any"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Comedy"
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "5bfe5981-203a-457a-bfaa-36846d7b79a8",
                    "leftValue": "={{ $json['What are your favorite film genres'] }}",
                    "rightValue": "Drama",
                    "operator": {
                      "type": "array",
                      "operation": "contains",
                      "rightType": "any"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Drama"
            },
            {
              "conditions": {
                "options": {
                  "caseSensitive": true,
                  "leftValue": "",
                  "typeValidation": "strict",
                  "version": 2
                },
                "conditions": [
                  {
                    "id": "adb1bfc5-08fd-4653-abe0-6f12aedda16a",
                    "leftValue": "={{ $json['What are your favorite film genres'] }}",
                    "rightValue": 1,
                    "operator": {
                      "type": "array",
                      "operation": "lengthGt",
                      "rightType": "number"
                    }
                  }
                ],
                "combinator": "and"
              },
              "renameOutput": true,
              "outputKey": "Final page"
            }
          ]
        },
        "options": {
          "allMatchingOutputs": true
        }
      },
      "type": "n8n-nodes-base.switch",
      "typeVersion": 3.2,
      "position": [
        100,
        0
      ],
      "id": "df96da7b-c7dc-43c6-8941-973842603e0c",
      "name": "Switch"
    },
    {
      "parameters": {
        "content": "## Form that may execute multiple branches\nThis form contains branching where more than one path may execute, depending on the user's selections.",
        "width": 380
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        -160,
        -260
      ],
      "typeVersion": 1,
      "id": "c51af5ad-8f6c-4f2a-8974-65c4abc4fcbf",
      "name": "Sticky Note"
    },
    {
      "parameters": {
        "content": "This Switch node determines which branches will execute.\n\nMultiple conditions may be true, resulting in more than one branch being executed. When this happens, n8n executes the first branch completely before returning to execute the next branch.",
        "height": 220,
        "width": 260,
        "color": 5
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        20,
        320
      ],
      "typeVersion": 1,
      "id": "eab3ff17-5030-4556-a0c7-2571345e8cdf",
      "name": "Sticky Note1"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "What is your favorite documentary?"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        700,
        -500
      ],
      "id": "dc55c82f-7d4f-4368-8ab5-69a673e92027",
      "name": "Documentary questions",
      "webhookId": "0c72f06e-4cc0-41eb-931c-7bf82bb1927e"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "What is your favorite action film?"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        700,
        -280
      ],
      "id": "3f76b5df-561b-4159-9e14-33a43d8c45a8",
      "name": "Action questions",
      "webhookId": "bea04786-25cc-477e-aaf1-ab68159cbe28"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for answering our documentary questions!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        920,
        -500
      ],
      "id": "16660e2e-a047-45d2-ba54-12d573633ece",
      "name": "Documentary thanks",
      "webhookId": "0238f2c2-8984-4adc-aade-308bb458c16e"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for answering our action film questions!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        920,
        -280
      ],
      "id": "1853276a-3ba6-4315-b772-fbeb0c68a477",
      "name": "Action thanks",
      "webhookId": "2e47b563-bd17-466c-86b7-9237be55d226"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "What is your favorite romance film?"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        700,
        -20
      ],
      "id": "cd7bc8d0-a143-4733-be84-320c88ef241b",
      "name": "Romance questions",
      "webhookId": "3f77a665-fc03-46ba-a58f-6d9bd7099028"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for answering our romance film questions!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        920,
        -20
      ],
      "id": "42d7c8b5-f66f-4b34-821c-0df91bbaa9ea",
      "name": "Romance thanks",
      "webhookId": "eee896c5-d116-4586-972d-3fe02073ed11"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "What is your favorite comedy film?"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        700,
        220
      ],
      "id": "b9422abf-1ad5-44e4-941d-692f72bc2fef",
      "name": "Comedy questions",
      "webhookId": "97b56894-28fb-47d1-b729-754e43f1ac09"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for answering our comedy film questions!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        920,
        220
      ],
      "id": "1db70bda-0752-41b7-a930-b90f6e64b3e7",
      "name": "Comedy thanks",
      "webhookId": "b021494a-5a35-4ade-b7c0-ca43a309268d"
    },
    {
      "parameters": {
        "formFields": {
          "values": [
            {
              "fieldLabel": "What is your favorite drama film?"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        700,
        480
      ],
      "id": "2bef931a-12d2-4873-ad19-9bdb0b5fe78f",
      "name": "Drama questions",
      "webhookId": "8d801d97-1103-42ee-a0c1-c1f1153727d9"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for answering our drama film questions!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        920,
        480
      ],
      "id": "1fd7fa2f-d1be-430a-bb98-ded89ad8fca0",
      "name": "Drama thanks",
      "webhookId": "46a782bc-21b2-4fcd-9c52-82a7bb20ec2c"
    },
    {
      "parameters": {
        "operation": "completion",
        "completionTitle": "Thank you for answering our film questions!",
        "options": {}
      },
      "type": "n8n-nodes-base.form",
      "typeVersion": 1,
      "position": [
        700,
        720
      ],
      "id": "7b0aeed0-0e13-4fcb-a3e9-c5ff4d6a77ca",
      "name": "Multi-selection thank you",
      "webhookId": "67fcd1f3-e5a6-4bf6-b17e-37b2a87f4c3d"
    },
    {
      "parameters": {
        "content": "n8n Form nodes using the **Form Ending** page type are only executed if they are the last node in the execution path.\n\nThese endings specific to a genre are only executed if this is the only valid branch.",
        "height": 1400,
        "width": 280,
        "color": 5
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        840,
        -740
      ],
      "typeVersion": 1,
      "id": "7bda913a-d75c-4b20-8be6-a767c008a8f6",
      "name": "Sticky Note2"
    },
    {
      "parameters": {
        "content": "\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\nThe switch includes this **Form Ending** node whenever more than one branch is executed.\n\nBecause this is the [final branch](https://docs.n8n.io/flow-logic/execution-order/) that will be executed, this is the final display whenever multiple branches are executed.",
        "height": 400,
        "width": 300,
        "color": 5
      },
      "type": "n8n-nodes-base.stickyNote",
      "position": [
        740,
        800
      ],
      "typeVersion": 1,
      "id": "9c3f93a5-5248-4ba1-99b5-9df6d21416c2",
      "name": "Sticky Note3"
    }
  ],
  "pinData": {},
  "connections": {
    "On form submission": {
      "main": [
        [
          {
            "node": "Switch",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Switch": {
      "main": [
        [
          {
            "node": "Documentary questions",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Action questions",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Romance questions",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Comedy questions",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Drama questions",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Multi-selection thank you",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Documentary questions": {
      "main": [
        [
          {
            "node": "Documentary thanks",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Action questions": {
      "main": [
        [
          {
            "node": "Action thanks",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Romance questions": {
      "main": [
        [
          {
            "node": "Romance thanks",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Comedy questions": {
      "main": [
        [
          {
            "node": "Comedy thanks",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Drama questions": {
      "main": [
        [
          {
            "node": "Drama thanks",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  },
  "active": false,
  "settings": {
    "executionOrder": "v1"
  },
  "versionId": "b1d38757-38ea-4ee8-a352-990185b17e31",
  "meta": {
    "instanceId": "1f94e052868811125a74dc63385a38f60e7a14ab6e00497af83e8b68412ec251"
  },
  "id": "kl3goXzWrfrWHpYv",
  "tags": []
}
```


### 节点选项 <a id="node-options"></a>

选择 **Add Option** 查看更多配置选项：

* **Form Title**：表单的标题。n8n 会把 **Form Title** 显示为网页标题，以及表单上的主 `h1` 标题。
* **Form Description**：表单的描述。n8n 会把 **Form Description** 显示为表单上主 `h1` 标题下方的副标题。此字段支持 HTML。用 `\n` 或 `<br>` 添加换行。Form Description 还会填充页面的 [HTML meta description](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name#standard_metadata_names_defined_in_the_html_specification)。
* **Button Label**：表单提交按钮使用的标签。n8n 会把 **Button Label** 显示为提交按钮的名称。
* **Custom Form Styling**：用 CSS 覆盖公开表单界面的默认样式。该字段会预填默认样式，你只需修改需要的部分。
* **Completion Page Title**：表单最终完成页的标题。

## 运行节点 <a id="running-the-node"></a>

### 构建与测试工作流 <a id="build-and-test-workflows"></a>

在构建或测试工作流时，使用 [n8n Form Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/)中的 **Test URL**。测试 URL 能保证你在编辑器 UI 中看到传入的数据，这对调试很有用。

有两种测试方式：

* 选择 **Execute Step**。n8n 会打开表单。提交表单后，n8n 会运行该节点及其之前的节点，但不运行工作流的其余部分。
* 选择 **Execute Workflow**。n8n 会打开表单。提交表单后，n8n 会运行整个工作流。

### 生产工作流 <a id="production-workflows"></a>

工作流就绪后，打开触发器节点，在 **From URLS** 选择器中选择 **Production URL**，切换为使用 n8n Form Trigger 的 **Production URL**。之后你可以发布工作流，用户提交表单时 n8n 会自动运行它。

使用生产 URL 时，请确保已保存并发布工作流。使用生产 URL 时，流经 Form 触发器的数据不会显示在编辑器 UI 中。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n Form 节点文档集成模板](https://n8n.io/integrations/n8n-form)或[搜索全部模板](https://n8n.io/workflows/)

