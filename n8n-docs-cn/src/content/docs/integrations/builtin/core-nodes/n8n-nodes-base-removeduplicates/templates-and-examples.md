---
title: "模板与示例"
---


这里是 n8n（工作流自动化平台）Remove Duplicates 节点的模板与示例文档，包含使用该节点的模板和使用示例。

以下是 [Remove Duplicates 节点](/integrations/builtin/core-nodes/n8n-nodes-base-removeduplicates/)的一些模板和示例。

:::note
**连续的示例**

本节的示例是一个连续序列。请按顺序逐个操作，以避免出现意外结果。
:::

## 模板 <a id="templates"></a>

[浏览 Remove Duplicates 节点的集成模板](https://n8n.io/integrations/remove-duplicates)或[搜索全部模板](https://n8n.io/workflows/)

## 用 Code 节点准备示例数据 <a id="set-up-sample-data-using-the-code-node"></a>

创建一个带示例输入数据的工作流来试用 Remove Duplicates 节点。

1. 在画布上添加一个 Code 节点，并把它连线到 Manual Trigger 节点。
2. 在 Code 节点中，把 **Mode** 设置为 **Run Once for Each Item**，把 **Language** 设置为 **JavaScript**。
3. 在 **JavaScript** 字段中粘贴以下 JavaScript 代码片段：

```js
let data =[];

return {
  data: [
    { id: 1, name: 'Taylor Swift', job: 'Pop star', last_updated: '2024-09-20T10:12:43.493Z' },
    { id: 2, name: 'Ed Sheeran', job: 'Singer-songwriter', last_updated: '2024-10-05T08:30:59.493Z' },
    { id: 3, name: 'Adele', job: 'Singer-songwriter', last_updated: '2024-10-07T14:15:59.493Z' },
    { id: 4, name: 'Bruno Mars', job: 'Singer-songwriter', last_updated: '2024-08-25T17:45:12.493Z' },
    { id: 1, name: 'Taylor Swift', job: 'Pop star', last_updated: '2024-09-20T10:12:43.493Z' },  // duplicate
    { id: 5, name: 'Billie Eilish', job: 'Singer-songwriter', last_updated: '2024-09-10T09:30:12.493Z' },
    { id: 6, name: 'Katy Perry', job: 'Pop star', last_updated: '2024-10-08T12:30:45.493Z' },
    { id: 2, name: 'Ed Sheeran', job: 'Singer-songwriter', last_updated: '2024-10-05T08:30:59.493Z' },  // duplicate
    { id: 7, name: 'Lady Gaga', job: 'Pop star', last_updated: '2024-09-15T14:45:30.493Z' },
    { id: 8, name: 'Rihanna', job: 'Pop star', last_updated: '2024-10-01T11:50:22.493Z' },
    { id: 3, name: 'Adele', job: 'Singer-songwriter', last_updated: '2024-10-07T14:15:59.493Z' },  // duplicate
    //{ id: 9, name: 'Tom Hanks', job: 'Actor', last_updated: '2024-10-17T13:58:31.493Z' },
    //{ id: 0, name: 'Madonna', job: 'Pop star', last_updated: '2024-10-17T17:11:38.493Z' },
    //{ id: 15, name: 'Bob Dylan', job: 'Folk singer', last_updated: '2024-09-24T08:03:16.493Z'},
    //{ id: 10, name: 'Harry Nilsson', job: 'Singer-songwriter', last_updated: '2020-10-17T17:11:38.493Z' },
    //{ id: 11, name: 'Kylie Minogue', job: 'Pop star', last_updated: '2024-10-24T08:03:16.493Z'},
  ]
}
```

4. 在画布上添加一个 Split Out 节点，并把它连线到 Code 节点。
5. 在 Split Out 节点中，在 **Fields To Split Out** 字段中输入 `data`。

## 从当前输入中移除重复项 <a id="removing-duplicates-from-the-current-input"></a>

1. 在画布上添加一个 Remove Duplicates 节点，并把它连线到 Split Out 节点。选择 **Remove items repeated within current input** 作为启动用的 **Action**。
2. 打开 Remove Duplicates 节点，确认 **Operation** 已设置为 **Remove Items Repeated Within Current Input**。
3. 在 **Compare** 字段中选择 **All fields**。
4. 选择 **Execute step** 运行 Remove Duplicates 节点，移除当前输入中的重复数据。

n8n 会移除所有字段数据都相同的条目。表格视图中的输出应如下所示：

| **id** | **name**      | **job**           | **last\_updated**        |
| ------ | ------------- | ----------------- | ------------------------ |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 4      | Bruno Mars    | Singer-songwriter | 2024-08-25T17:45:12.493Z |
| 5      | Billie Eilish | Singer-songwriter | 2024-09-10T09:30:12.493Z |
| 6      | Katy Perry    | Pop star          | 2024-10-08T12:30:45.493Z |
| 7      | Lady Gaga     | Pop star          | 2024-09-15T14:45:30.493Z |
| 8      | Rihanna       | Pop star          | 2024-10-01T11:50:22.493Z |

5. 再次打开 Remove Duplicates 节点，把 **Compare** 参数改为 **Selected Fields**。
6. 在 **Fields To Compare** 字段中输入 `job`。
7. 选择 **Execute step** 运行 Remove Duplicates 节点，移除当前输入中的重复数据。

n8n 会移除当前输入中 `job` 数据相同的条目。表格视图中的输出应如下所示：

| **id** | **name**     | **job**           | **last\_updated**        |
| ------ | ------------ | ----------------- | ------------------------ |
| 1      | Taylor Swift | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran   | Singer-songwriter | 2024-10-05T08:30:59.493Z |

## 保留值为新值的条目 <a id="keep-items-where-the-value-is-new"></a>

1. 打开 Remove Duplicates 节点，把 **Operation** 设置为 **Remove Items Processed in Previous Executions**。
2. 把 **Keep Items Where** 参数设置为 **Value Is New**。
3. 把 **Value to Dedupe On** 参数设置为 `{{ $json.name }}`。
4. 在画布上选择 **Execute workflow** 运行工作流。打开 Remove Duplicates 节点查看结果。

n8n 会把当前输入数据与之前执行中存储的条目进行比较。由于这是首次以该操作运行 Remove Duplicates 节点，n8n 会处理所有数据条目并把它们放入 **Kept** 输出标签页。条目的顺序可能与输入数据中的顺序不同：

| **id** | **name**      | **job**           | **last\_updated**        |
| ------ | ------------- | ----------------- | ------------------------ |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 4      | Bruno Mars    | Singer-songwriter | 2024-08-25T17:45:12.493Z |
| 5      | Billie Eilish | Singer-songwriter | 2024-09-10T09:30:12.493Z |
| 6      | Katy Perry    | Pop star          | 2024-10-08T12:30:45.493Z |
| 7      | Lady Gaga     | Pop star          | 2024-09-15T14:45:30.493Z |
| 8      | Rihanna       | Pop star          | 2024-10-01T11:50:22.493Z |

:::note
**只与之前的执行进行比较**

当前输入的条目只与之前执行中存储的条目进行比较。这意味着在此操作模式下，当前输入内部重复的条目不会被移除。如果需要移除当前输入内部*以及*跨执行的重复条目，请按顺序连线两个 Remove Duplicates 节点。把第一个节点设置为使用 **Remove Items Repated Within Current Input** 操作，第二个节点设置为使用 **Remove Items Processed in Previous Executions** 操作。
:::

5. 打开 Code 节点，取消注释（移除 `//`）“Tom Hanks” 那一行。
6. 在画布上再次选择 **Execute workflow**。再次打开 Remove Duplicates 节点查看结果。

n8n 会把当前输入数据与之前执行中存储的条目进行比较。这一次，**Kept** 标签页包含来自 Code 节点的一条新记录：

| **id** | **name**  | **job** | **last\_updated**        |
| ------ | --------- | ------- | ------------------------ |
| 9      | Tom Hanks | Actor   | 2024-10-17T13:58:31.493Z |

**Discarded** 标签页包含上一次执行处理过的条目：

| **id** | **name**      | **job**           | **last\_updated**        |
| ------ | ------------- | ----------------- | ------------------------ |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 4      | Bruno Mars    | Singer-songwriter | 2024-08-25T17:45:12.493Z |
| 5      | Billie Eilish | Singer-songwriter | 2024-09-10T09:30:12.493Z |
| 6      | Katy Perry    | Pop star          | 2024-10-08T12:30:45.493Z |
| 7      | Lady Gaga     | Pop star          | 2024-09-15T14:45:30.493Z |
| 8      | Rihanna       | Pop star          | 2024-10-01T11:50:22.493Z |

继续之前，先清除去重历史，为下一个示例做好准备：

7. 打开 Remove Duplicates 节点，把 **Operation** 设置为 **Clear Deduplication History**。
8. 选择 **Execute step** 清除当前的去重历史。

## 保留值大于此前所有值的条目 <a id="keep-items-where-the-value-is-higher-than-any-previous-value"></a>

1. 打开 Remove Duplicates 节点，把 **Operation** 设置为 **Remove Items Processed in Previous Executions**。
2. 把 **Keep Items Where** 参数设置为 **Value Is Higher than Any Previous Value**。
3. 把 **Value to Dedupe On** 参数设置为 `{{ $json.id }}`。
4. 在画布上选择 **Execute workflow** 运行工作流。打开 Remove Duplicates 节点查看结果。

n8n 会把当前输入数据与之前执行中存储的条目进行比较。由于这是清除去重历史后首次运行 Remove Duplicates 节点，n8n 会处理所有数据条目并把它们放入 **Kept** 输出标签页。条目的顺序可能与输入数据中的顺序不同：

| **id** | **name**      | **job**           | **last\_updated**        |
| ------ | ------------- | ----------------- | ------------------------ |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 4      | Bruno Mars    | Singer-songwriter | 2024-08-25T17:45:12.493Z |
| 5      | Billie Eilish | Singer-songwriter | 2024-09-10T09:30:12.493Z |
| 6      | Katy Perry    | Pop star          | 2024-10-08T12:30:45.493Z |
| 7      | Lady Gaga     | Pop star          | 2024-09-15T14:45:30.493Z |
| 8      | Rihanna       | Pop star          | 2024-10-01T11:50:22.493Z |
| 9      | Tom Hanks     | Actor             | 2024-10-17T13:58:31.493Z |

5. 打开 Code 节点，取消注释（移除 `//`）“Madonna” 和 “Bob Dylan” 那几行。
6. 在画布上再次选择 **Execute workflow**。再次打开 Remove Duplicates 节点查看结果。

n8n 会把当前输入数据与之前执行中存储的条目进行比较。这一次，**Kept** 标签页只包含 “Bob Dylan” 的一条记录。n8n 保留此条目是因为它的 `id` 列值（15）大于此前所有值（之前的最大值为 9）：

| **id** | **name**  | **job**     | **last\_updated**        |
| ------ | --------- | ----------- | ------------------------ |
| 15     | Bob Dylan | Folk singer | 2024-09-24T08:03:16.493Z |

**Discarded** 标签页包含 `id` 列值等于或小于此前最大值（9）的 13 个条目。虽然它是新条目，此表仍包含 “Madonna” 的记录，因为它的 `id` 值不大于此前的最大值：

| **id** | **name**      | **job**           | **last\_updated**        |
| ------ | ------------- | ----------------- | ------------------------ |
| 0      | Madonna       | Pop star          | 2024-10-17T17:11:38.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 4      | Bruno Mars    | Singer-songwriter | 2024-08-25T17:45:12.493Z |
| 5      | Billie Eilish | Singer-songwriter | 2024-09-10T09:30:12.493Z |
| 6      | Katy Perry    | Pop star          | 2024-10-08T12:30:45.493Z |
| 7      | Lady Gaga     | Pop star          | 2024-09-15T14:45:30.493Z |
| 8      | Rihanna       | Pop star          | 2024-10-01T11:50:22.493Z |
| 9      | Tom Hanks     | Actor             | 2024-10-17T13:58:31.493Z |

继续之前，先清除去重历史，为下一个示例做好准备：

7. 打开 Remove Duplicates 节点，把 **Operation** 设置为 **Clear Deduplication History**。
8. 选择 **Execute step** 清除当前的去重历史。

## 保留日期晚于此前所有日期的条目 <a id="keep-items-where-the-value-is-a-date-later-than-any-previous-date"></a>

1. 打开 Remove Duplicates 节点，把 **Operation** 设置为 **Remove Items Processed in Previous Executions**。
2. 把 **Keep Items Where** 参数设置为 **Value Is a Date Later than Any Previous Date**。
3. 把 **Value to Dedupe On** 参数设置为 `{{ $json.last_updated }}`。
4. 在画布上选择 **Execute workflow** 运行工作流。打开 Remove Duplicates 节点查看结果。

n8n 会把当前输入数据与之前执行中存储的条目进行比较。由于这是清除去重历史后首次运行 Remove Duplicates 节点，n8n 会处理所有数据条目并把它们放入 **Kept** 输出标签页。条目的顺序可能与输入数据中的顺序不同：

| **id** | **name**      | **job**           | **last\_updated**        |
| ------ | ------------- | ----------------- | ------------------------ |
| 0      | Madonna       | Pop star          | 2024-10-17T17:11:38.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 4      | Bruno Mars    | Singer-songwriter | 2024-08-25T17:45:12.493Z |
| 5      | Billie Eilish | Singer-songwriter | 2024-09-10T09:30:12.493Z |
| 6      | Katy Perry    | Pop star          | 2024-10-08T12:30:45.493Z |
| 7      | Lady Gaga     | Pop star          | 2024-09-15T14:45:30.493Z |
| 8      | Rihanna       | Pop star          | 2024-10-01T11:50:22.493Z |
| 9      | Tom Hanks     | Actor             | 2024-10-17T13:58:31.493Z |
| 15     | Bob Dylan     | Folk singer       | 2024-09-24T08:03:16.493Z |

5. 打开 Code 节点，取消注释（移除 `//`）“Harry Nilsson” 和 “Kylie Minogue” 那几行。
6. 在画布上再次选择 **Execute workflow**。再次打开 Remove Duplicates 节点查看结果。

n8n 会把当前输入数据与之前执行中存储的条目进行比较。这一次，**Kept** 标签页只包含 “Kylie Minogue” 的一条记录。n8n 保留此条目是因为它的 `last_updated` 列值（`2024-10-24T08:03:16.493Z`）晚于此前所有值（之前最晚的日期为 `2024-10-17T17:11:38.493Z`）：

| **id** | **name**      | **job**  | **last\_updated**        |
| ------ | ------------- | -------- | ------------------------ |
| 11     | Kylie Minogue | Pop star | 2024-10-24T08:03:16.493Z |

**Discarded** 标签页包含 `last_updated` 列值等于或早于此前最晚日期（`2024-10-17T17:11:38.493Z`）的 15 个条目。虽然它是新条目，此表仍包含 “Harry Nilsson” 的记录，因为它的 `last_updated` 值不晚于此前的最大值：

| **id** | **name**      | **job**           | **last\_updated**        |
| ------ | ------------- | ----------------- | ------------------------ |
| 10     | Harry Nilsson | Singer-songwriter | 2020-10-17T17:11:38.493Z |
| 0      | Madonna       | Pop star          | 2024-10-17T17:11:38.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 1      | Taylor Swift  | Pop star          | 2024-09-20T10:12:43.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 2      | Ed Sheeran    | Singer-songwriter | 2024-10-05T08:30:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 3      | Adele         | Singer-songwriter | 2024-10-07T14:15:59.493Z |
| 4      | Bruno Mars    | Singer-songwriter | 2024-08-25T17:45:12.493Z |
| 5      | Billie Eilish | Singer-songwriter | 2024-09-10T09:30:12.493Z |
| 6      | Katy Perry    | Pop star          | 2024-10-08T12:30:45.493Z |
| 7      | Lady Gaga     | Pop star          | 2024-09-15T14:45:30.493Z |
| 8      | Rihanna       | Pop star          | 2024-10-01T11:50:22.493Z |
| 9      | Tom Hanks     | Actor             | 2024-10-17T13:58:31.493Z |
| 15     | Bob Dylan     | Folk singer       | 2024-09-24T08:03:16.493Z |
