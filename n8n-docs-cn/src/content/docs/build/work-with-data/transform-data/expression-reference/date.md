---
title: "Date"
---


## *`Date`*.**`toDateTime()`** <a id="datetodatetime"></a>

**说明**：把 JavaScript Date 转换为 Luxon DateTime。转换后的 DateTime 包含相同的信息，但更易于操作。

**语法**：*`Date`*.toDateTime()

**返回**：DateTime

**来源**：n8n 自定义功能

**示例**：

```javascript
// date = new Date("2024-03-30T18:49")
date.toDateTime().plus(5, 'days') //=> 2024-04-04T18:49
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
