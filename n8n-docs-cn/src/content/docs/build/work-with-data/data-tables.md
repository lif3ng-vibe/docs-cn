---
title: "数据表"
description: "在项目边界内为工作流提供结构化表格数据管理"
---


在项目边界内为工作流提供结构化表格数据管理

## 概览 <a id="overview"></a>

数据表（data table）把数据存储直接集成到你的 n8n 环境中。借助数据表，你可以直接在工作流中保存、管理并操作数据，而不必依赖外部数据库系统，适用于以下场景：

* 在同一项目的多个工作流之间持久化数据
* 存储标记以防止重复运行或控制工作流触发
* 在多个工作流之间复用提示词或消息
* 存储 AI 工作流的评估数据
* 存储工作流执行产生的数据
* 组合来自不同来源的数据以充实你的数据集
* 创建查找表，作为工作流中的快速参考

## 使用数据表 <a id="working-with-data-tables"></a>

你可以通过三种方式创建、过滤和管理数据表及其数据：使用 **Data Table 节点**、**DataTable API 端点**，或**数据表标签页**。

### Data Table 节点 <a id="data-table-node"></a>

在工作流内部使用数据表来存储和管理数据，随着工作流运行自动完成创建、读取、更新和删除。

完整文档请参见 [Data Table 节点](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/)。

### DataTable API 端点 <a id="datatable-api-endpoint"></a>

使用 n8n API 中的 `/datatables` 端点以编程方式操作数据表。

完整文档请参见 [API 参考](/connect/n8n-api/build-and-run/data-tables/)。

### 数据表标签页 <a id="data-table-tab"></a>

通过可视化界面直接在 UI 中查看和操作数据表。这让你无需构建工作流即可浏览和编辑数据、管理表。

1. 在你的 n8n 项目中，选择**数据表**（Data tables）标签页。
2. 点击右上角的分裂按钮，选择**创建数据表**（Create Data table）。

   ![创建数据表](/img/WJsZS5wbmc-create-data-table.png)
3. 为你的表输入一个有描述性的名称。
4. 选择建表方式：

   * **从零开始**（From scratch）：通过可视化界面手动定义列并添加行，创建新表。
   * **导入 CSV**（Import CSV）：上传一个 CSV 文件，自动创建表结构并填充文件中的数据。

   在随后出现的表视图中，你可以：

   * 重命名或删除数据表及其列
   * 添加列并调整顺序，整理你的数据
   * 添加、删除和更新行
   * 编辑已有数据
   * [收藏数据表](/build/manage-workflows/favorite-items/)以便快速访问

## 导出与导入数据 <a id="exporting-and-importing-data"></a>

在**数据表**（Data tables）标签页中，你可以：

* 直接把 CSV 数据导入数据表，如[上一节](#data-table-tab)所述
* 下载数据表的 CSV 文件。点击左上角的三点菜单，选择**下载 CSV**（Download CSV）。

## 数据表的注意事项与限制 <a id="considerations-and-limitations-of-data-tables"></a>

* 数据表适合轻量到中等规模的数据存储。默认情况下，一个实例中所有数据表占用的总存储空间上限为 200 MiB。在自托管环境中，你可以用环境变量 `N8N_DATA_TABLES_MAX_SIZE_BYTES` 修改这个大小上限。
* 当你的数据表占用接近存储上限的 80% 时，n8n 会显示警告。达到存储上限时会再次出现最终警告。超出上限将禁止向表手动添加数据，并导致工作流在尝试插入或更新数据时执行出错。
* 默认情况下，在项目中创建的数据表对该项目的所有成员可见。
* 管理员（Admin）和所有者（Owner）可以查看所有用户（User）的数据表。
* 每个数据表只属于一个项目。与工作流和凭据不同，数据表不能单独共享。Data Table 节点只会使用与工作流同项目的数据表，会拒绝来自其他项目的表，即使你有权访问那个项目。关于项目隔离了哪些内容，请参考[在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/#what-projects-isolate-and-what-they-dont)。
* 不支持从 Code 节点直接以编程方式访问数据表。你无法通过内置方法或变量访问数据表的值。

## 数据表与变量的对比 <a id="data-tables-versus-variables"></a>

| 特性                    | 数据表 | 变量 |
| -------------------------- | ----------- | --------- |
| 统一的表格视图       | ✓           | ✗         |
| 行列关系   | ✓           | ✗         |
| 跨项目访问       | ✗           | ✓         |
| 单个值展示   | ✗           | ✓         |
| 针对短值优化 | ✗           | ✓         |
| 结构化数据            | ✓           | ✗         |
| 限定在项目范围内         | ✓           | ✗         |
| 值可用作表达式  | ✗           | ✓         |

## 相关资源

* [处理数据](/build/work-with-data/)
* [理解 n8n 的数据结构](/build/work-with-data/understand-n8ns-data-structure/)
* [表达式与数据节点](/build/work-with-data/expressions-versus-data-nodes/)
* [引用数据](/build/work-with-data/reference-data/)
* [变换数据](/build/work-with-data/transform-data/)
* [过滤不需要的数据](/build/work-with-data/filter-out-unwanted-data/)
* [固定与模拟数据](/build/work-with-data/pin-and-mock-data/)
* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
