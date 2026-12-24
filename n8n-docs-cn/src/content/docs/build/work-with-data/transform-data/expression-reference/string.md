---
title: "String"
---


## *`String`*.**`base64Decode()`** <a id="stringbase64decode"></a>

**说明**：把纯文本转换为 base64 编码的字符串

**语法**：*`String`*.base64Encode()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"aGVsbG8=".base64Decode() //=> "hello"
```

## *`String`*.**`base64Encode()`** <a id="stringbase64encode"></a>

**说明**：把 base64 编码的字符串转换为纯文本

**语法**：*`String`*.base64Encode()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"hello".base64Encode() //=> "aGVsbG8="
```

## *`String`*.**`concat()`** <a id="stringconcat"></a>

**说明**：把一个或多个字符串连接到基础字符串的末尾。也可以使用 `+` 运算符（见示例）。

**语法**：*`String`*.concat(string1, string2?, ..., stringN?)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `string1` (String) - 要追加的第一个字符串
* `string2` (String) - 可选 - 要追加的第二个字符串
* `stringN` (String) - 可选 - 要追加的第 N 个字符串

**示例**：

```javascript
'sea'.concat('food') //=> 'seafood'
'sea' + 'food' //=> 'seafood'
```

```javascript
'work'.concat('a', 'holic') //=> 'workaholic'
```

## *`String`*.**`extractDomain()`** <a id="stringextractdomain"></a>

**说明**：如果字符串是邮箱地址或 URL，返回其域名（找不到时返回 `undefined`）。

如果字符串还包含其他内容，请先尝试 `extractEmail()` 或 `extractUrl()`。

`extractDomain()` 按以下顺序读取字符串：

1. 如果整个字符串是一个邮箱地址，返回 `@` 之后的部分。
2. 如果整个字符串是 URL 或域名，返回主机名。协议（`http`、`https` 或 `ftp`）可有可无，也接受 `mailto:` 前缀。对于以协议开头的 URL，主机前的用户信息（`user@`）以及路径或查询中的 `@` 都不会影响结果。主机名必须是至少含一个点号的域名、`localhost` 或 IPv4 地址。`extractDomain()` 不会把其他主机形式（例如 IPv6 地址或不含点号的名称）当作 URL。这类字符串适用规则 3。
3. 如果字符串不含空格且包含邮箱地址，返回第一个地址的域名。

其余所有情况都返回 `undefined`。包含空格的字符串总是返回 `undefined`。

**语法**：*`String`*.extractDomain()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"me@example.com".extractDomain() //=> 'example.com'
```

```javascript
"http://n8n.io/workflows".extractDomain() //=> 'n8n.io'
```

```javascript
"https://medium.com/@jane.doe".extractDomain() //=> 'medium.com'
```

```javascript
"mailto:me@example.com".extractDomain() //=> 'example.com'
```

```javascript
"<me@example.com>".extractDomain() //=> 'example.com'
```

```javascript
// No protocol, and the whole string has the format of an email address
"example.com/a@b.com".extractDomain() //=> 'b.com'
```

```javascript
"Name <me@example.com>".extractDomain() //=> undefined
```

```javascript
"It's me@example.com".extractEmail().extractDomain() //=> 'example.com'
```

## *`String`*.**`extractEmail()`** <a id="stringextractemail"></a>

**说明**：提取字符串中找到的第一个邮箱。找不到时返回 `undefined`。

**语法**：*`String`*.extractEmail()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"My email is me@example.com".extractEmail() //=> 'me@example.com'
```

## *`String`*.**`extractUrl()`** <a id="stringextracturl"></a>

**说明**：提取字符串中找到的第一个 URL。找不到时返回 `undefined`。只能识别完整 URL，例如以 `http` 开头的 URL。

**语法**：*`String`*.extractUrl()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"Check out http://n8n.io".extractUrl() //=> 'http://n8n.io'
```

## *`String`*.**`extractUrlPath()`** <a id="stringextracturlpath"></a>

**说明**：返回 URL 的路径，不含查询字符串和片段。URL 必须包含协议（scheme），例如 `https:`。无法把字符串解析为 URL 时返回 `undefined`。

如果字符串还包含其他内容，请先尝试 `extractUrl()`。

`extractUrlPath()` 返回的路径遵循这些规则：

* 没有路径的 `http` 或 `https` URL 返回 `/`。
* 路径会解析 `.` 和 `..` 段：`/v1/../v2` 变为 `/v2`。
* 空格和非 ASCII 字符使用 `%XX` 编码。已编码的字符保持不变。
* 含非 ASCII 字符的主机名和 `file:` URL 在不同[表达式引擎](/img/WVuZ2luZXM-expression-engines.png)下可能给出不同结果。这可能造成编辑器预览与工作流运行之间的差异。

**语法**：*`String`*.extractUrlPath()

**返回**：String 或 `undefined`

**来源**：n8n 自定义功能

**示例**：

```javascript
"https://n8n.io/workflows?sort=new#top".extractUrlPath() //=> '/workflows'
```

```javascript
"Check out http://n8n.io/workflows".extractUrl().extractUrlPath() //=> '/workflows'
```

## *`String`*.**`hash()`** <a id="stringhash"></a>

**说明**：返回用给定算法哈希后的字符串。未指定时默认使用 md5。

**语法**：*`String`*.hash(algo?)

**返回**：String

**来源**：n8n 自定义功能

**参数**：

* `algo` (String) - 可选 - 要使用的哈希算法。可取 `md5`、`base64`、`sha1`、`sha224`、`sha256`、`sha384`、`sha512`、`sha3`、`ripemd160`

**示例**：

```javascript
"hello".hash() //=> '5d41402abc4b2a76b9719d911017c592'
```

## *`String`*.**`includes()`** <a id="stringincludes"></a>

**说明**：如果字符串包含 `searchString`，返回 `true`。区分大小写。

**语法**：*`String`*.includes(searchString, start?)

**返回**：Boolean

**来源**：JavaScript 函数

**参数**：

* `searchString` (String) - 要搜索的文本
* `start` (Number) - 可选 - 开始搜索的位置（索引）

**示例**：

```javascript
'team'.includes('tea') //=> true
'team'.includes('i') //=> false 
```

```javascript
// Returns false if the case doesn't match, so consider using .toLowerCase() first
'team'.includes('Tea') //=> false
'Team'.toLowerCase().includes('tea') //=> true
```

## *`String`*.**`indexOf()`** <a id="stringindexof"></a>

**说明**：返回 `searchString` 在基础字符串中首次出现的索引（位置），找不到时返回 -1。区分大小写。

**语法**：*`String`*.indexOf(searchString, start?)

**返回**：Number

**来源**：JavaScript 函数

**参数**：

* `searchString` (String) - 要搜索的文本
* `start` (Number) - 可选 - 开始搜索的位置（索引）

**示例**：

```javascript
'steam'.indexOf('tea') //=> 1
'steam'.indexOf('i') //=> -1 
```

```javascript
// Returns -1 if the case doesn't match, so consider using .toLowerCase() first
'STEAM'.indexOf('tea') //=> -1
'STEAM'.toLowerCase().indexOf('tea') //=> 1
```

## *`String`*.**`isDomain()`** <a id="stringisdomain"></a>

**说明**：如果字符串是一个域名，返回 `true`

**语法**：*`String`*.isDomain()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
"n8n.io".isDomain() //=> true
```

```javascript
"http://n8n.io".isDomain() //=> false
```

```javascript
"hello".isDomain() //=> false
```

## *`String`*.**`isEmail()`** <a id="stringisemail"></a>

**说明**：如果整个字符串就是一个邮箱地址，返回 `true`

如果字符串还包含其他内容，请先尝试 `extractEmail()`。

字符串包含以下内容时，`isEmail()` 返回 `false`：

* 地址前面或后面的任何字符，例如标点符号或尖括号。
* `mailto:` 前缀，或包含 `@` 的 URL。
* 多个地址。
* 地址开头的点号，或 `@` 前连续两个点号。
* 空格，包括字符串开头或结尾的空格。请先用 `trim()` 去除。

地址前后的制表符或换行符不会影响结果。

`isEmail()` 只检查地址的格式，不检查地址是否真实存在。

**语法**：*`String`*.isEmail()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
"me@example.com".isEmail() //=> true
```

```javascript
"It's me@example.com".isEmail() //=> false
```

```javascript
"me@example.com;".isEmail() //=> false
```

```javascript
"mailto:me@example.com".isEmail() //=> false
```

```javascript
"https://medium.com/@jane.doe".isEmail() //=> false
```

```javascript
"me@example.com\n".isEmail() //=> true
```

```javascript
" me@example.com".isEmail() //=> false
```

```javascript
"hello".isEmail() //=> false
```

## *`String`*.**`isEmpty()`** <a id="stringisempty"></a>

**说明**：如果字符串没有字符，或为 `null`、`undefined`，返回 `true`

**语法**：*`String`*.isEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
"".isEmpty() // => true
```

```javascript
"hello".isEmpty() // => false
```

## *`String`*.**`isNotEmpty()`** <a id="stringisnotempty"></a>

**说明**：如果字符串至少有一个字符，返回 `true`

**语法**：*`String`*.isNotEmpty()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
"hello".isNotEmpty() // => true
```

```javascript
"".isNotEmpty() // => false
```

## *`String`*.**`isNumeric()`** <a id="stringisnumeric"></a>

**说明**：如果字符串表示一个数字，返回 `true`

**语法**：*`String`*.isNumeric()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
"1.2234".isNumeric() // true
```

```javascript
"hello".isNumeric() // false
```

```javascript
"123E23".isNumeric() // true
```

## *`String`*.**`isUrl()`** <a id="stringisurl"></a>

**说明**：如果字符串是一个有效的 URL，返回 `true`

**语法**：*`String`*.isUrl()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
"https://n8n.io".isUrl() //=> true
```

```javascript
"n8n.io".isUrl() //=> false
```

```javascript
"hello".isUrl() //=> false
```

## *`String`*.**`length`** <a id="stringlength"></a>

**说明**：字符串中的字符数。大多数 emoji 算作两个字符。

严格来说，`length` 统计的是 UTF-16 代码单元，与标准 JavaScript 的 `length` 一致。大多数 emoji 使用两个代码单元。`length()` 返回相同的数字。

要把每个 emoji 算作一个字符，请使用 `[...text].length`。部分 emoji（例如国旗）由多个 emoji 组合而成，它们仍然会被算作多个。

**语法**：*`String`*.length

**返回**：Number

**来源**：JavaScript 函数

**示例**：

```javascript
"hello".length //=> 5
```

```javascript
"Hi 😀".length //=> 5
```

```javascript
[..."Hi 😀"].length //=> 4
```

```javascript
[..."🇫🇷"].length //=> 2
```

## *`String`*.**`match()`** <a id="stringmatch"></a>

**说明**：用[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)匹配字符串。返回包含第一个匹配的数组；如果正则表达式中设置了 `g` 标志，则返回所有匹配。没有匹配时返回 `null`。

如果只是检查文本是否存在，建议改用 `includes()`。

**语法**：*`String`*.match(regexp)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `regexp` (RegExp) - 包含待查找模式的[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)。存在 `g` 标志时会查找多个匹配（见示例）。

**示例**：

```javascript
// Match all words starting with 'r'
"rock and roll".match(/r[^ ]*/g) //=> ['rock', 'roll']
```

```javascript
// Match first word starting with 'r' (no 'g' flag)
"rock and roll".match(/r[^ ]*/) //=> ['rock']
```

```javascript
// For case-insensitive, add 'i' flag
"ROCK and roll".match(/r[^ ]*/ig) //=> ['ROCK', 'roll']
```

## *`String`*.**`parseJson()`** <a id="stringparsejson"></a>

**说明**：返回该字符串表示的 JavaScript 对象或值；字符串不是有效的 JSON 时返回 `undefined`。不支持单引号 JSON。

**语法**：*`String`*.parseJson()

**返回**：any

**来源**：n8n 自定义功能

**示例**：

```javascript
'{"name":"Nathan"}'.parseJson() //=> {"name":"Nathan"}
```

```javascript
"{'name':'Nathan'}".parseJson() //=> undefined
```

```javascript
'hello'.parseJson() //=> undefined
```

## *`String`*.**`quote()`** <a id="stringquote"></a>

**说明**：给字符串加上引号，并转义字符串中已有的引号。构造 JSON、SQL 等内容时很有用。

**语法**：*`String`*.quote(mark?)

**返回**：String

**来源**：n8n 自定义功能

**参数**：

* `mark` (String) - 可选 - 要使用的引号类型

**示例**：

```javascript
'Nathan says "hi"'.quote() //=> '"Nathan says \"hi\""'
```

## *`String`*.**`removeMarkdown()`** <a id="stringremovemarkdown"></a>

**说明**：移除字符串中的全部 Markdown 格式。同时移除 HTML 标签。

**语法**：*`String`*.removeMarkdown()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"*bold*, [link]()".removeMarkdown() //=> "bold, link"
```

## *`String`*.**`removeTags()`** <a id="stringremovetags"></a>

**说明**：从字符串中移除标签，例如 HTML 或 XML 标签

**语法**：*`String`*.removeTags()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"<b>bold</b>, <a>link</a>".removeTags() //=> "bold, link"
```

## *`String`*.**`replace()`** <a id="stringreplace"></a>

**说明**：返回把第一次出现的 `pattern` 替换为 `replacement` 后的字符串。

要替换全部出现位置，请改用 `replaceAll()`。

**语法**：*`String`*.replace(pattern, replacement)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `pattern` (String|RegExp) - 字符串中要替换的模式。可以是匹配用的字符串，也可以是[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)。
* `replacement` (String) - 用于替换的新文本

**示例**：

```javascript
'Red or blue or green'.replace('or', 'and') //=> 'Red and blue or green'
```

```javascript
// A global, case-insensitive replacement:
let text = "Mr Blue has a blue house and a blue car";
let result = text.replace(/blue/gi, "red");
```

```javascript
// A function to return the replacement text:
let text = "Mr Blue has a blue house and a blue car";
let result = text.replace(/blue|house|car/i, function (x) {
  return x.toUpperCase();
});
```

## *`String`*.**`replaceAll()`** <a id="stringreplaceall"></a>

**说明**：返回把所有出现的 `pattern` 都替换为 `replacement` 后的字符串

**语法**：*`String`*.replaceAll(pattern, replacement)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `pattern` (String|RegExp) - 字符串中要替换的模式。可以是匹配用的字符串，也可以是[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)。
* `replacement` (String|function) - 用于替换的新文本。可以是字符串，也可以是返回字符串的函数（见示例）。

**示例**：

```javascript
'Red or blue or green'.replace('or', 'and') //=> 'Red and blue and green'
```

```javascript
// Uppercase any occurrences of 'blue' or 'car'
// (You must include the 'g' flag when using a regex)

// text = 'Mr Blue has a blue car'
text.replaceAll(/blue|car/gi, x => x.toUpperCase()) //=> 'Mr BLUE has a BLUE CAR'

// Or with traditional function notation:
text.replaceAll(/blue|car/gi, function(x){return x.toUpperCase()}) //=> 'Mr BLUE has a BLUE CAR'
```

## *`String`*.**`replaceSpecialChars()`** <a id="stringreplacespecialchars"></a>

**说明**：把字符串中的特殊字符替换为最接近的 ASCII 字符

**语法**：*`String`*.replaceSpecialChars()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"déjà".replaceSpecialChars() //=> "deja"
```

## *`String`*.**`search()`** <a id="stringsearch"></a>

**说明**：返回模式在字符串中首次出现的索引（位置），找不到时返回 -1。模式用[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)指定。要用文本代替，见 `indexOf()`。

**语法**：*`String`*.search(regexp)

**返回**：Number

**来源**：JavaScript 函数

**参数**：

* `regexp` (RegExp) - 包含待查找模式的[正则表达式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)

**示例**：

```javascript
// Pos of first word starting with 'n'
"Neat n8n node".search(/n[^ ]*/) //=> 5
```

```javascript
// Case-insensitive match with 'i'
// Pos of first word starting with 'n' or 'N'
"Neat n8n node".search(/n[^ ]*/i) //=> 0
```

## *`String`*.**`slice()`** <a id="stringslice"></a>

**说明**：在给定位置提取字符串的一个片段。更高级的提取见 `match()`。

**语法**：*`String`*.slice(start, end?)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `start` (Number) - 开始的位置。位置从 0 开始。负数表示从字符串末尾向前数。
* `end` (String) - 可选 - 选取到的位置。位于 end 位置的字符不包含在内。负数表示从字符串末尾向前选取。省略时一直提取到字符串末尾。

**示例**：

```javascript
'Hello from n8n'.slice(0, 5) //=> 'Hello'
```

```javascript
'Hello from n8n'.slice(6) //=> 'from n8n'
```

```javascript
'Hello from n8n'.slice(-3) //=> 'n8n'
```

## *`String`*.**`split()`** <a id="stringsplit"></a>

**说明**：把字符串拆分为子字符串数组。每次拆分都在 `separator` 处进行，分隔符不会包含在输出中。

对数组使用 `join()` 的逆操作。

**语法**：*`String`*.split(separator?, limit?)

**返回**：Array

**来源**：JavaScript 函数

**参数**：

* `separator` (String) - 可选 - 用于拆分的字符串（或正则表达式）。省略时返回包含原字符串的数组。
* `limit` (Number) - 可选 - 返回数组元素的最大数量。省略时返回全部元素。

**示例**：

```javascript
"wind,fire,water".split(",") //=> ['wind', 'fire', 'water']
```

```javascript
"me and you and her".split("and") //=> ['me ', ' you ', ' her']
```

```javascript
// Split one or more of space, comma and '?' using a regular expression
"me? you, and her".split(/[ ,?]+/) //=> ['me', 'you', 'and', 'her']
```

## *`String`*.**`startsWith()`** <a id="stringstartswith"></a>

**说明**：如果字符串以 `searchString` 开头，返回 `true`。区分大小写。

**语法**：*`String`*.startsWith(searchString, start?)

**返回**：Boolean

**来源**：JavaScript 函数

**参数**：

* `searchString` (String) - 用来检查基础字符串开头的文本
* `start` (Number) - 可选 - 开始搜索的位置（索引）

**示例**：

```javascript
'team'.startsWith('tea') //=> true
'team'.startsWith('Tea') //=> false
```

```javascript
// Returns false if the case doesn't match, so consider using .toLowerCase() first
'Team'.toLowerCase().startsWith('tea') //=> true
```

## *`String`*.**`substring()`** <a id="stringsubstring"></a>

**说明**：在给定位置提取字符串的一个片段。更高级的提取见 `match()`。

**语法**：*`String`*.substring(start, end?)

**返回**：String

**来源**：JavaScript 函数

**参数**：

* `start` (Number) - 开始的位置。位置从 0 开始。
* `end` (String) - 可选 - 选取到的位置。位于 end 位置的字符不包含在内。省略时一直提取到字符串末尾。

**示例**：

```javascript
'Hello from n8n'.substring(0, 5) //=> 'Hello'
```

```javascript
'Hello from n8n'.substring(6) //=> 'from n8n'
```

## *`String`*.**`toBoolean()`** <a id="stringtoboolean"></a>

**说明**：把字符串转换为布尔值。`0`、`false` 和 `no` 解析为 `false`，其余解析为 `true`。不区分大小写。

**语法**：*`String`*.toBoolean()

**返回**：Boolean

**来源**：n8n 自定义功能

**示例**：

```javascript
"true".toBoolean() //=> true
```

```javascript
"false".toBoolean() //=> false
```

```javascript
"0".toBoolean() //=> false
```

```javascript
"hello".toBoolean() //=> true
```

## *`String`*.**`toDateTime()`** <a id="stringtodatetime"></a>

**说明**：把字符串转换为 DateTime。便于做进一步转换。支持的字符串格式有 ISO 8601、HTTP、RFC2822、SQL 以及以毫秒为单位的 Unix 时间戳。

要解析其他格式，请使用 [`DateTime.fromFormat()`](https://moment.github.io/luxon/api-docs/index.html#datetimefromformat)。

**语法**：*`String`*.toDateTime()

**返回**：DateTime

**来源**：n8n 自定义功能

**示例**：

```javascript
"2024-03-29T18:06:31.798+01:00".toDateTime()
```

```javascript
"Fri, 29 Mar 2024 18:08:01 +0100".toDateTime()
```

```javascript
"20240329".toDateTime()
```

```javascript
"1711732132990".toDateTime()
```

## *`String`*.**`toJsonString()`** <a id="stringtojsonstring"></a>

**说明**：为把字符串插入 JSON 对象做准备。转义所有引号和特殊字符（例如换行符），并给字符串加上引号。

与 JavaScript 的 `JSON.stringify()` 相同。

**语法**：*`String`*.toJsonString()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
// str = 'The "best" colours: red\nbrown'
str.toJsonString() //=> '"The \\"best\\" colours: red\\nbrown"'
```

## *`String`*.**`toLowerCase()`** <a id="stringtolowercase"></a>

**说明**：把字符串中的所有字母转换为小写

**语法**：*`String`*.toLowerCase()

**返回**：String

**来源**：JavaScript 函数

**示例**：

```javascript
"I'm SHOUTing".toLowerCase() //=> "i'm shouting"
```

## *`String`*.**`toNumber()`** <a id="stringtonumber"></a>

**说明**：把表示数字的字符串转换为数字。如果字符串不是以有效的数字开头则抛出错误。

**语法**：*`String`*.toNumber()

**返回**：Number

**来源**：n8n 自定义功能

**示例**：

```javascript
"123".toNumber() //=> 123
```

```javascript
"1.23E10".toNumber() //=> 12300000000
```

## *`String`*.**`toSentenceCase()`** <a id="stringtosentencecase"></a>

**说明**：把字符串的大小写改为句首大写格式。每句的首字母大写，其余字母小写。

**语法**：*`String`*.toSentenceCase()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"quick! brown FOX".toSentenceCase() //=> "Quick! Brown fox"
```

## *`String`*.**`toSnakeCase()`** <a id="stringtosnakecase"></a>

**说明**：把字符串的格式改为蛇形命名（snake case）。空格和连字符替换为 `_`，符号被移除，所有字母变为小写。

**语法**：*`String`*.toSnakeCase()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"quick brown $FOX".toSnakeCase() //=> "quick_brown_fox"
```

## *`String`*.**`toTitleCase()`** <a id="stringtotitlecase"></a>

**说明**：把字符串的大小写改为标题格式。每个单词的首字母大写，其余保持不变。短介词和连词不大写（例如 'a'、'the'）。

**语法**：*`String`*.toTitleCase()

**返回**：String

**来源**：n8n 自定义功能

**示例**：

```javascript
"quick a brown FOX".toTitleCase() //=> "Quick a Brown Fox"
```

## *`String`*.**`toUpperCase()`** <a id="stringtoupper"></a>

**说明**：把字符串中的所有字母转换为大写

**语法**：*`String`*.toUpperCase()

**来源**：JavaScript 函数

**示例**：

```javascript
"I'm not angry".toUpperCase() //=> "I'M NOT ANGRY"
```

## *`String`*.**`trim()`** <a id="stringtrim"></a>

**说明**：移除字符串两端的空白字符。空白字符包括换行符、制表符、空格等。

**语法**：*`String`*.trim()

**返回**：String

**来源**：JavaScript 函数

**示例**：

```javascript
'   lonely   '.trim() //=> 'lonely'
```

## *`String`*.**`urlDecode()`** <a id="stringurldecode"></a>

**说明**：解码 URL 编码的字符串。把所有 `%XX` 形式的字符编码替换为对应的字符。

如果字符串不是有效的 URL 编码字符串，`urlDecode()` 不会报错，表达式返回 `undefined`。当 `%` 后面没有两个十六进制数字，或字符编码无法构成有效的 UTF-8 字符时，就会出现这种情况。

**语法**：*`String`*.urlDecode(allChars?)

**返回**：String

**来源**：n8n 自定义功能

**参数**：

* `allChars` (Boolean) - 可选 - 是否解码属于 URI 语法一部分的字符（例如 `=`、`?`）

**示例**：

```javascript
"name%3DNathan%20Automat".urlDecode() //=> "name=Nathan Automat"
```

```javascript
"name%3DNathan%20Automat".urlDecode(true) //=> "name%3DNathan Automat"
```

```javascript
// No error for a string that isn't valid
"100%".urlDecode() //=> undefined
```

## *`String`*.**`urlEncode()`** <a id="stringurlencode"></a>

**说明**：编码字符串，使其可用于 URL。空格和特殊字符替换为 `%XX` 形式的编码。

**语法**：*`String`*.urlEncode(allChars?)

**返回**：String

**来源**：n8n 自定义功能

**参数**：

* `allChars` (Boolean) - 可选 - 是否编码属于 URI 语法一部分的字符（例如 `=`、`?`）

**示例**：

```javascript
"name=Nathan Automat".urlEncode() //=> "name%3DNathan%20Automat"
```

```javascript
"name=Nathan Automat".urlEncode(true) //=> "name=Nathan%20Automat"
```

## 相关资源

* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
