---
title: "String"
---


## *`String`*.**`base64Decode()`** <a id="stringbase64decode"></a>

**Description:** Converts plain text to a base64-encoded string

**Syntax:** *`String`*.base64Encode()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"aGVsbG8=".base64Decode() //=> "hello"
```

## *`String`*.**`base64Encode()`** <a id="stringbase64encode"></a>

**Description:** Converts a base64-encoded string to plain text

**Syntax:** *`String`*.base64Encode()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"hello".base64Encode() //=> "aGVsbG8="
```

## *`String`*.**`concat()`** <a id="stringconcat"></a>

**Description:** Joins one or more strings onto the end of the base string. Alternatively, use the `+` operator (see examples).

**Syntax:** *`String`*.concat(string1, string2?, ..., stringN?)

**Returns:** String

**Source:** JavaScript function

**Parameters:**

* `string1` (String) - The first string to append
* `string2` (String) - optional - The second string to append
* `stringN` (String) - optional - The Nth string to append

**Examples:**

```javascript
'sea'.concat('food') //=> 'seafood'
'sea' + 'food' //=> 'seafood'
```

```javascript
'work'.concat('a', 'holic') //=> 'workaholic'
```

## *`String`*.**`extractDomain()`** <a id="stringextractdomain"></a>

**Description:** If the string is an email address or URL, returns its domain (or `undefined` if nothing found).

If the string also contains other content, try using `extractEmail()` or `extractUrl()` first.

`extractDomain()` reads the string in this order:

1. If the whole string is one email address, it returns the part after the `@`.
2. If the whole string is a URL or a domain, it returns the host. The protocol (`http`, `https`, or `ftp`) is optional, and a `mailto:` prefix is accepted. For a URL that starts with a protocol, user information before the host (`user@`) and an `@` in the path or query don't change the result. The host must be a domain name with at least one dot, `localhost`, or an IPv4 address. `extractDomain()` doesn't read other hosts, such as an IPv6 address or a name without a dot, as a URL. Rule 3 applies to these strings.
3. If the string has no spaces and contains an email address, it returns the domain of the first address.

In every other case, it returns `undefined`. A string that contains a space always returns `undefined`.

**Syntax:** *`String`*.extractDomain()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Extracts the first email found in the string. Returns `undefined` if none is found.

**Syntax:** *`String`*.extractEmail()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"My email is me@example.com".extractEmail() //=> 'me@example.com'
```

## *`String`*.**`extractUrl()`** <a id="stringextracturl"></a>

**Description:** Extracts the first URL found in the string. Returns `undefined` if none is found. Only recognizes full URLs, e.g. those starting with `http`.

**Syntax:** *`String`*.extractUrl()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"Check out http://n8n.io".extractUrl() //=> 'http://n8n.io'
```

## *`String`*.**`extractUrlPath()`** <a id="stringextracturlpath"></a>

**Description:** Returns the path of a URL, excluding the query string and the fragment. The URL must include a scheme, such as `https:`. Returns `undefined` if it can't read the string as a URL.

If the string also contains other content, try using `extractUrl()` first.

The path that `extractUrlPath()` returns follows these rules:

* An `http` or `https` URL with no path returns `/`.
* Paths resolve `.` and `..` segments: `/v1/../v2` becomes `/v2`.
* Spaces and non-ASCII characters use `%XX` encoding. Existing encoded characters stay unchanged.
* Host names with non-ASCII characters and `file:` URLs can give different results across [expression engines](/img/WVuZ2luZXM-expression-engines.png). This can cause differences between editor previews and workflow runs.

**Syntax:** *`String`*.extractUrlPath()

**Returns:** String or `undefined`

**Source:** Custom n8n functionality

**Examples:**

```javascript
"https://n8n.io/workflows?sort=new#top".extractUrlPath() //=> '/workflows'
```

```javascript
"Check out http://n8n.io/workflows".extractUrl().extractUrlPath() //=> '/workflows'
```

## *`String`*.**`hash()`** <a id="stringhash"></a>

**Description:** Returns the string hashed with the given algorithm. Defaults to md5 if not specified.

**Syntax:** *`String`*.hash(algo?)

**Returns:** String

**Source:** Custom n8n functionality

**Parameters:**

* `algo` (String) - optional - The hashing algorithm to use. One of `md5`, `base64`, `sha1`, `sha224`, `sha256`, `sha384`, `sha512`, `sha3`, `ripemd160`

**Examples:**

```javascript
"hello".hash() //=> '5d41402abc4b2a76b9719d911017c592'
```

## *`String`*.**`includes()`** <a id="stringincludes"></a>

**Description:** Returns `true` if the string contains the `searchString`. Case-sensitive.

**Syntax:** *`String`*.includes(searchString, start?)

**Returns:** Boolean

**Source:** JavaScript function

**Parameters:**

* `searchString` (String) - The text to search for
* `start` (Number) - optional - The position (index) to start searching from

**Examples:**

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

**Description:** Returns the index (position) of the first occurrence of `searchString` within the base string, or -1 if not found. Case-sensitive.

**Syntax:** *`String`*.indexOf(searchString, start?)

**Returns:** Number

**Source:** JavaScript function

**Parameters:**

* `searchString` (String) - The text to search for
* `start` (Number) - optional - The position (index) to start searching from

**Examples:**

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

**Description:** Returns `true` if the string is a domain

**Syntax:** *`String`*.isDomain()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Returns `true` if the whole string is one email address

If the string also contains other content, try using `extractEmail()` first.

`isEmail()` returns `false` if the string contains:

* Any character before or after the address, for example punctuation or angle brackets.
* A `mailto:` prefix, or a URL that contains an `@`.
* More than one address.
* A dot at the start of the address, or two dots in a row before the `@`.
* A space, including a space at the start or end of the string. Use `trim()` first to remove it.

A tab or line break before or after the address doesn't change the result.

`isEmail()` checks the format of the address only. It doesn't check that the address exists.

**Syntax:** *`String`*.isEmail()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Returns `true` if the string has no characters or is `null` or `undefined`

**Syntax:** *`String`*.isEmpty()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

```javascript
"".isEmpty() // => true
```

```javascript
"hello".isEmpty() // => false
```

## *`String`*.**`isNotEmpty()`** <a id="stringisnotempty"></a>

**Description:** Returns `true` if the string has at least one character

**Syntax:** *`String`*.isNotEmpty()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

```javascript
"hello".isNotEmpty() // => true
```

```javascript
"".isNotEmpty() // => false
```

## *`String`*.**`isNumeric()`** <a id="stringisnumeric"></a>

**Description:** Returns `true` if the string represents a number

**Syntax:** *`String`*.isNumeric()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Returns `true` if the string is a valid URL

**Syntax:** *`String`*.isUrl()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** The number of characters in the string. Most emoji count as two characters.

Technically, `length` counts UTF-16 code units, like the standard JavaScript `length`. Most emoji use two code units. `length()` returns the same number.

To count each emoji as one character, use `[...text].length`. Some emoji, such as flags, combine more than one emoji. They still count as more than one.

**Syntax:** *`String`*.length

**Returns:** Number

**Source:** JavaScript function

**Examples:**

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

**Description:** Matches the string against a [regular expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions). Returns an array containing the first match, or all matches if the `g` flag is set in the regular expression. Returns `null` if no matches are found.

For checking whether text is present, consider `includes()` instead.

**Syntax:** *`String`*.match(regexp)

**Returns:** Array

**Source:** JavaScript function

**Parameters:**

* `regexp` (RegExp) - A [regular expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions) with the pattern to look for. Will look for multiple matches if the `g` flag is present (see examples).

**Examples:**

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

**Description:** Returns the JavaScript Object or value represented by the string, or `undefined` if the string isn’t valid JSON. Single-quoted JSON is not supported.

**Syntax:** *`String`*.parseJson()

**Returns:** any

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Wraps a string in quotation marks, and escapes any quotation marks already in the string. Useful when constructing JSON, SQL, etc.

**Syntax:** *`String`*.quote(mark?)

**Returns:** String

**Source:** Custom n8n functionality

**Parameters:**

* `mark` (String) - optional - The type of quotation mark to use

**Examples:**

```javascript
'Nathan says "hi"'.quote() //=> '"Nathan says \"hi\""'
```

## *`String`*.**`removeMarkdown()`** <a id="stringremovemarkdown"></a>

**Description:** Removes any Markdown formatting from the string. Also removes HTML tags.

**Syntax:** *`String`*.removeMarkdown()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"*bold*, [link]()".removeMarkdown() //=> "bold, link"
```

## *`String`*.**`removeTags()`** <a id="stringremovetags"></a>

**Description:** Removes tags, such as HTML or XML, from the string

**Syntax:** *`String`*.removeTags()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"<b>bold</b>, <a>link</a>".removeTags() //=> "bold, link"
```

## *`String`*.**`replace()`** <a id="stringreplace"></a>

**Description:** Returns a string with the first occurrence of `pattern` replaced by `replacement`.

To replace all occurrences, use `replaceAll()` instead.

**Syntax:** *`String`*.replace(pattern, replacement)

**Returns:** String

**Source:** JavaScript function

**Parameters:**

* `pattern` (String|RegExp) - The pattern in the string to replace. Can be a string to match or a [regular expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions).
* `replacement` (String) - The new text to replace with

**Examples:**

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

**Description:** Returns a string with all occurrences of `pattern` replaced by `replacement`

**Syntax:** *`String`*.replaceAll(pattern, replacement)

**Returns:** String

**Source:** JavaScript function

**Parameters:**

* `pattern` (String|RegExp) - The pattern in the string to replace. Can be a string to match or a [regular expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions).
* `replacement` (String|function) - The new text to replace with. Can be a string or a function that returns a string (see examples).

**Examples:**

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

**Description:** Replaces special characters in the string with the closest ASCII character

**Syntax:** *`String`*.replaceSpecialChars()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"déjà".replaceSpecialChars() //=> "deja"
```

## *`String`*.**`search()`** <a id="stringsearch"></a>

**Description:** Returns the index (position) of the first occurrence of a pattern within the string, or -1 if not found. The pattern is specified using a [regular expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions). To use text instead, see `indexOf()`.

**Syntax:** *`String`*.search(regexp)

**Returns:** Number

**Source:** JavaScript function

**Parameters:**

* `regexp` (RegExp) - A [regular expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions) with the pattern to look for

**Examples:**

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

**Description:** Extracts a fragment of the string at the given position. For more advanced extraction, see `match()`.

**Syntax:** *`String`*.slice(start, end?)

**Returns:** String

**Source:** JavaScript function

**Parameters:**

* `start` (Number) - The position to start from. Positions start at 0. Negative numbers count back from the end of the string.
* `end` (String) - optional - The position to select up to. The character at the end position is not included. Negative numbers select from the end of the string. If omitted, will extract to the end of the string.

**Examples:**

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

**Description:** Splits the string into an array of substrings. Each split is made at the `separator`, and the separator isn’t included in the output.

The opposite of using `join()` on an array.

**Syntax:** *`String`*.split(separator?, limit?)

**Returns:** Array

**Source:** JavaScript function

**Parameters:**

* `separator` (String) - optional - The string (or regular expression) to use for splitting. If omitted, an array with the original string is returned.
* `limit` (Number) - optional - The max number of array elements to return. Returns all elements if omitted.

**Examples:**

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

**Description:** Returns `true` if the string starts with `searchString`. Case-sensitive.

**Syntax:** *`String`*.startsWith(searchString, start?)

**Returns:** Boolean

**Source:** JavaScript function

**Parameters:**

* `searchString` (String) - The text to check against the start of the base string
* `start` (Number) - optional - The position (index) to start searching from

**Examples:**

```javascript
'team'.startsWith('tea') //=> true
'team'.startsWith('Tea') //=> false
```

```javascript
// Returns false if the case doesn't match, so consider using .toLowerCase() first
'Team'.toLowerCase().startsWith('tea') //=> true
```

## *`String`*.**`substring()`** <a id="stringsubstring"></a>

**Description:** Extracts a fragment of the string at the given position. For more advanced extraction, see `match()`.

**Syntax:** *`String`*.substring(start, end?)

**Returns:** String

**Source:** JavaScript function

**Parameters:**

* `start` (Number) - The position to start from. Positions start at 0.
* `end` (String) - optional - The position to select up to. The character at the end position is not included. If omitted, will extract to the end of the string.

**Examples:**

```javascript
'Hello from n8n'.substring(0, 5) //=> 'Hello'
```

```javascript
'Hello from n8n'.substring(6) //=> 'from n8n'
```

## *`String`*.**`toBoolean()`** <a id="stringtoboolean"></a>

**Description:** Converts the string to a boolean value. `0`, `false` and `no` resolve to `false`, everything else to `true`. Case-insensitive.

**Syntax:** *`String`*.toBoolean()

**Returns:** Boolean

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Converts the string to a DateTime. Useful for further transformation. Supported formats for the string are ISO 8601, HTTP, RFC2822, SQL and Unix timestamp in milliseconds.

To parse other formats, use [`DateTime.fromFormat()`](https://moment.github.io/luxon/api-docs/index.html#datetimefromformat).

**Syntax:** *`String`*.toDateTime()

**Returns:** DateTime

**Source:** Custom n8n functionality

**Examples:**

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

**Description:** Prepares the string to be inserted into a JSON object. Escapes any quotes and special characters (e.g. new lines), and wraps the string in quotes.

The same as JavaScript’s `JSON.stringify()`.

**Syntax:** *`String`*.toJsonString()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
// str = 'The "best" colours: red\nbrown'
str.toJsonString() //=> '"The \\"best\\" colours: red\\nbrown"'
```

## *`String`*.**`toLowerCase()`** <a id="stringtolowercase"></a>

**Description:** Converts all letters in the string to lower case

**Syntax:** *`String`*.toLowerCase()

**Returns:** String

**Source:** JavaScript function

**Examples:**

```javascript
"I'm SHOUTing".toLowerCase() //=> "i'm shouting"
```

## *`String`*.**`toNumber()`** <a id="stringtonumber"></a>

**Description:** Converts a string representing a number to a number. Throws an error if the string doesn’t start with a valid number.

**Syntax:** *`String`*.toNumber()

**Returns:** Number

**Source:** Custom n8n functionality

**Examples:**

```javascript
"123".toNumber() //=> 123
```

```javascript
"1.23E10".toNumber() //=> 12300000000
```

## *`String`*.**`toSentenceCase()`** <a id="stringtosentencecase"></a>

**Description:** Changes the capitalization of the string to sentence case. The first letter of each sentence is capitalized and all others are lowercased.

**Syntax:** *`String`*.toSentenceCase()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"quick! brown FOX".toSentenceCase() //=> "Quick! Brown fox"
```

## *`String`*.**`toSnakeCase()`** <a id="stringtosnakecase"></a>

**Description:** Changes the format of the string to snake case. Spaces and dashes are replaced by `_`, symbols are removed and all letters are lowercased.

**Syntax:** *`String`*.toSnakeCase()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"quick brown $FOX".toSnakeCase() //=> "quick_brown_fox"
```

## *`String`*.**`toTitleCase()`** <a id="stringtotitlecase"></a>

**Description:** Changes the capitalization of the string to title case. The first letter of each word is capitalized and the others left unchanged. Short prepositions and conjunctions aren’t capitalized (e.g. ‘a’, ‘the’).

**Syntax:** *`String`*.toTitleCase()

**Returns:** String

**Source:** Custom n8n functionality

**Examples:**

```javascript
"quick a brown FOX".toTitleCase() //=> "Quick a Brown Fox"
```

## *`String`*.**`toUpperCase()`** <a id="stringtouppercase"></a>

**Description:** Converts all letters in the string to upper case (capitals)

**Syntax:** *`String`*.toUpperCase()

**Source:** JavaScript function

**Examples:**

```javascript
"I'm not angry".toUpperCase() //=> "I'M NOT ANGRY"
```

## *`String`*.**`trim()`** <a id="stringtrim"></a>

**Description:** Removes whitespace from both ends of the string. Whitespace includes new lines, tabs, spaces, etc.

**Syntax:** *`String`*.trim()

**Returns:** String

**Source:** JavaScript function

**Examples:**

```javascript
'   lonely   '.trim() //=> 'lonely'
```

## *`String`*.**`urlDecode()`** <a id="stringurldecode"></a>

**Description:** Decodes a URL-encoded string. Replaces any character codes in the form of `%XX` with their corresponding characters.

If the string isn't a valid URL-encoded string, `urlDecode()` doesn't cause an error. The expression returns `undefined`. This happens when two hexadecimal digits don't follow a `%`, or when the character codes don't form a valid UTF-8 character.

**Syntax:** *`String`*.urlDecode(allChars?)

**Returns:** String

**Source:** Custom n8n functionality

**Parameters:**

* `allChars` (Boolean) - optional - Whether to decode characters that are part of the URI syntax (e.g. `=`, `?`)

**Examples:**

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

**Description:** Encodes the string so that it can be used in a URL. Spaces and special characters are replaced with codes of the form `%XX`.

**Syntax:** *`String`*.urlEncode(allChars?)

**Returns:** String

**Source:** Custom n8n functionality

**Parameters:**

* `allChars` (Boolean) - optional - Whether to encode characters that are part of the URI syntax (e.g. `=`, `?`)

**Examples:**

```javascript
"name=Nathan Automat".urlEncode() //=> "name%3DNathan%20Automat"
```

```javascript
"name=Nathan Automat".urlEncode(true) //=> "name=Nathan%20Automat"
```

## Related resources

* [Expression reference](/build/work-with-data/transform-data/expression-reference/)

