import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Claude Code 插件市场（受管技能）

LiteLLM AI 网关充当 Claude Code 插件的中央注册中心。管理员可以管控整个组织内可用的插件，工程师则可以从单一来源发现并安装经过批准的插件。

## 前置要求

- LiteLLM 代理已在运行并连接数据库
- 拥有 LiteLLM UI 的管理员权限
- 插件托管在 GitHub、GitLab、任何可通过 git 访问的 URL 上，或以 zip 压缩包形式放在 HTTPS 主机上

## 管理员指南：管理市场

### 第 1 步：进入 Skills

在 LiteLLM 管理界面（Admin UI）中，点击左侧导航菜单里的 **Skills**。只有代理管理员可以添加、编辑、启用、停用或删除插件。

<Image img={require('../../img/claude_code_marketplace/step1_navigate_plugins.jpeg')} style={{ width: '800px', height: 'auto' }} />

### 第 2 步：查看插件列表

你会看到所有已注册插件的列表。在这里可以添加、启用、停用或删除插件。

<Image img={require('../../img/claude_code_marketplace/step3_plugins_list.jpeg')} style={{ width: '800px', height: 'auto' }} />

### 第 3 步：添加新插件

点击 **+ Add Skill**，把一个插件注册进你的市场。

<Image img={require('../../img/claude_code_marketplace/step4_add_plugin.jpeg')} style={{ width: '800px', height: 'auto' }} />

### 第 4 步：填写插件详情

先粘贴来源 URL。它可以是 GitHub URL、通过 HTTPS 或 SSH 的 git clone URL、指向子目录的 `tree/<branch>/<path>` 链接，或指向 zip 文件的 HTTPS 链接。LiteLLM 会识别来源类型并给出名称建议。然后填写名称（kebab-case，例如 `my-plugin`）以及各可选项：domain、namespace、description、category、keywords、version 和 author。

<Image img={require('../../img/claude_code_marketplace/step5_plugin_form.jpeg')} style={{ width: '800px', height: 'auto' }} />

### 第 5 步：提交插件

填完详情后，点击 **Add Skill** 完成注册。

<Image img={require('../../img/claude_code_marketplace/step9_submit.jpeg')} style={{ width: '800px', height: 'auto' }} />

### 第 6 步：启用/停用插件

新插件一经添加即处于启用状态。通过开关控制哪些插件出现在公开市场中。启用的插件对所有人可见。被停用的插件只对通过 **Allowed Skills**（`object_permission.skills`）获得授权的密钥或团队可见，详见[私有技能](../skills_gateway/access.md)。

<Image img={require('../../img/claude_code_marketplace/step11_enable_plugin.jpeg')} style={{ width: '800px', height: 'auto' }} />

## 工程师指南：安装插件

### 第 1 步：添加 LiteLLM 市场

把你们公司的 LiteLLM 市场添加到 Claude Code：

```bash
claude plugin marketplace add http://your-litellm-proxy:4000/claude-code/marketplace.json
```

如果你被授予了私有插件，请附上你的密钥，让它们也出现在列表里：

```bash
claude plugin marketplace add "http://your-litellm-proxy:4000/claude-code/marketplace.json?key=sk-..."
```

只有当 `claude_code_marketplace_auth_required` 处于关闭状态时，`?key=` 形式才有效。如果你的代理要求市场必须携带密钥，请像[要求市场携带密钥](#require-a-key-for-the-marketplace)一节所示，通过 `settings.json` 添加。

<Image img={require('../../img/claude_code_marketplace/step12_cli_marketplace.jpeg')} style={{ width: '800px', height: 'auto' }} />

### 第 2 步：浏览可用插件

在 Claude Code 中运行 `/plugin` 浏览 `litellm` 市场中的插件，或直接从代理列出：

```bash
curl http://your-litellm-proxy:4000/claude-code/marketplace.json
```

### 第 3 步：安装插件

从市场安装任意插件：

```bash
claude plugin install my-plugin@litellm
```

<Image img={require('../../img/claude_code_marketplace/step15_cli_paste.jpeg')} style={{ width: '800px', height: 'auto' }} />

### 第 4 步：确认安装

插件此时已安装完毕、可以使用了：

<Image img={require('../../img/claude_code_marketplace/step16_cli_complete.jpeg')} style={{ width: '800px', height: 'auto' }} />

## 要求市场携带密钥

<SinceVersion v="1.109.0" />

默认情况下，`GET /claude-code/marketplace.json` 会把启用的插件提供给任何能访问代理的人。要求使用 LiteLLM 密钥，请在代理配置中开启 `claude_code_marketplace_auth_required`：

```yaml
general_settings:
  claude_code_marketplace_auth_required: true
```

该设置是布尔值，默认为 `false`。带引号的 `"true"`（例如来自环境变量或保存在数据库里的值）也会将其开启。在 `config.yaml` 中，非布尔值会让代理在启动时失败，并抛出指名该设置的校验错误。

开启后，该端点只从请求头读取密钥，可以是 `Authorization: Bearer <key>` 或 `x-litellm-api-key: Bearer <key>`，不再接受 `?key=` 查询参数。不带密钥、密钥未知或带 `?key=` 参数的请求会得到 `401`，并附 `WWW-Authenticate: Bearer` 响应头；在 Claude Code 中添加市场时会显示 `HTTP 401`。`allowed_routes` 不包含 `/claude-code/marketplace.json` 的密钥会得到 `403`。该设置还会让 `GET /public/skill_hub` 返回空列表，因此公开模型中心的 Skills 标签页为空。如果你还设置了 `allow_requests_on_db_unavailable: true`，那么数据库故障期间代理无法校验的密钥会得到 `503`，而不是目录。

然后每位工程师把密钥加到自己 `~/.claude/settings.json` 里市场来源的 `headers` 中。不要放在项目的 `.claude/settings.json` 里，那个文件通常会被提交进仓库：

```json
{
  "extraKnownMarketplaces": {
    "litellm": {
      "source": {
        "source": "url",
        "url": "https://<your-proxy>/claude-code/marketplace.json",
        "headers": {
          "Authorization": "Bearer <your-litellm-key>"
        }
      }
    }
  }
}
```

如果你之前用 `/plugin marketplace add` 添加过市场，先在 Claude Code 中运行 `/plugin marketplace remove litellm`。然后照旧用 `/plugin install <plugin>@litellm` 安装插件。代理要求密钥后，管理界面会在技能页面的 **How to Use** 之下的 **See one-time setup** 中显示同样的代码片段。

这会把密钥以明文保存在设置文件里。要让一条命令来输出请求头，可以在 `https://` 的 `url` 来源上设置 Claude Code 的 [`headersHelper`](https://code.claude.com/docs/en/settings-reference#marketplace-source-types)，这需要 Claude Code v2.1.238 或更高版本。

## API 参考

### 市场端点（默认公开，除非要求密钥）

#### GET `/claude-code/marketplace.json`

返回供 Claude Code 发现用的市场目录。除非开启了 `claude_code_marketplace_auth_required`，该端点是公开的；开启后需要在请求头里携带 LiteLLM 密钥，参见[要求市场携带密钥](#require-a-key-for-the-marketplace)。该设置关闭时，不带密钥的请求列出启用的插件，带 `?key=sk-...` 的请求还会列出授予该密钥或其团队的已停用插件。设置开启时，请求头里的密钥起到同样的作用。

```bash
curl http://localhost:4000/claude-code/marketplace.json
```

设置开启时，把密钥放在请求头里发送：

```bash
curl http://localhost:4000/claude-code/marketplace.json \
  -H "Authorization: Bearer sk-..."
```

**响应**：

```json
{
  "name": "litellm",
  "owner": {
    "name": "LiteLLM",
    "email": "support@litellm.ai"
  },
  "plugins": [
    {
      "name": "my-plugin",
      "source": {
        "source": "github",
        "repo": "org/my-plugin"
      },
      "version": "1.0.0",
      "description": "My awesome plugin",
      "category": "productivity",
      "keywords": ["automation", "tools"]
    }
  ]
}
```

### 管理端点（需要认证）

下述每个写端点都要求代理管理员密钥，其他任何密钥都会被拒绝并收到 `401` 或 `403`。读端点接受任何密钥，只返回该密钥可见的插件。

#### POST `/claude-code/plugins`

注册一个新插件。该操作只创建；名称已存在时返回 `409`。

```bash
curl -X POST http://localhost:4000/claude-code/plugins \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-plugin",
    "source": {"source": "github", "repo": "org/my-plugin"},
    "version": "1.0.0",
    "description": "My awesome plugin",
    "category": "productivity",
    "keywords": ["automation", "tools"]
  }'
```

#### GET `/claude-code/plugins`

列出调用者可见的插件：代理管理员能看到全部，其他密钥则看到启用的插件加上授予该密钥的那些。加 `?enabled_only=true` 可只返回启用的插件。

```bash
curl http://localhost:4000/claude-code/plugins \
  -H "Authorization: Bearer sk-..."
```

#### GET `/claude-code/plugins/{name}`

获取单个插件。对未授予调用者的已停用插件返回 `403`。

```bash
curl http://localhost:4000/claude-code/plugins/my-plugin \
  -H "Authorization: Bearer sk-..."
```

#### PUT `/claude-code/plugins/{name}`

替换一个已有插件。名称来自路径，不可更改。这是整体替换，省略的字段会重置为默认值，`version` 省略时会被清空。

```bash
curl -X PUT http://localhost:4000/claude-code/plugins/my-plugin \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{
    "source": {"source": "github", "repo": "org/my-plugin"},
    "version": "1.1.0",
    "description": "My awesome plugin, now with more tools",
    "category": "productivity",
    "keywords": ["automation", "tools"]
  }'
```

#### POST `/claude-code/plugins/{name}/enable`

启用一个插件。

```bash
curl -X POST http://localhost:4000/claude-code/plugins/my-plugin/enable \
  -H "Authorization: Bearer sk-..."
```

#### POST `/claude-code/plugins/{name}/disable`

停用一个插件。

```bash
curl -X POST http://localhost:4000/claude-code/plugins/my-plugin/disable \
  -H "Authorization: Bearer sk-..."
```

#### DELETE `/claude-code/plugins/{name}`

删除一个插件。

```bash
curl -X DELETE http://localhost:4000/claude-code/plugins/my-plugin \
  -H "Authorization: Bearer sk-..."
```

## 在 Claude Desktop 中自动安装插件

<SinceVersion v="1.107.0" />

当你的 LiteLLM 代理同时是 Claude Desktop 的推理网关时，第三方 Claude Desktop 可以为每一位用户安装插件，而无需各用户自行选择加入。在插件上设置 `installation_preference`，LiteLLM 就会在该插件 `marketplace.json` 条目中把它作为 `installationPreference` 提供。该字段目前仅限 API 使用，管理界面尚无对应控件。`GET /claude-code/plugins`、`GET /claude-code/plugins/{name}` 与 `GET /public/skill_hub` 都会以 `installation_preference` 形式返回它。`sha256` 必须是该 zip 的 64 位十六进制 SHA-256 摘要。下方摘要只是示例，请替换为 `shasum -a 256 my-plugin-1.0.0.zip` 的输出。LiteLLM 只校验摘要是 64 位十六进制字符，不校验它与 zip 是否匹配；而 Anthropic 的 [Claude Desktop extensions 文档](https://claude.com/docs/third-party/claude-desktop/extensions)指出，只要同步中的任何一个压缩包下载失败或摘要校验失败，Desktop 就不会安装其中的任何东西，因此一个错误摘要会阻断该市场的所有自动安装：

```bash
curl -X POST http://localhost:4000/claude-code/plugins \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-plugin",
    "source": {
      "source": "archive",
      "url": "https://litellm.example.com/plugins/my-plugin-1.0.0.zip",
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    },
    "installation_preference": "auto_install"
  }'
```

该插件在 `marketplace.json` 中的条目随后如下所示：

```json
{
  "name": "my-plugin",
  "source": {
    "source": "archive",
    "url": "https://litellm.example.com/plugins/my-plugin-1.0.0.zip",
    "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  },
  "version": "1.0.0",
  "installationPreference": "auto_install"
}
```

只有当 `marketplace.json` 由其 `inferenceGatewayBaseUrl` 或 `bootstrapUrl` 同源提供时，Claude Desktop 才会遵循每插件 `installationPreference`，而且仅适用于 `archive` 来源且其 `sha256` 对应的 zip 位于同一来源的情况。根据同一份 Anthropic 文档，Desktop 根本不会列出 `marketplace.json` URL 中的其他来源类型，因此当 `installation_preference` 设置在非 `archive` 来源的插件上，或在未带 `sha256` 的 archive 上设置 `auto_install` 或 `required` 时，LiteLLM 会返回 400。LiteLLM 不检查压缩包来源，也不自行提供插件 zip，所以示例中类似 `/plugins/` 的路径在你未在入口把该路径路由到自己的文件服务器（与代理同源）之前会返回 `404`。LiteLLM 也接受请求键名为 `installationPreference`（即 Claude Desktop 读取的名称）；若同一请求同时发送两种拼写且取值冲突，会返回 422。

Claude Desktop 2.31226.1 把每插件 `required` 等同于 `auto_install` 对待：它会自行安装插件，但用户仍可将其关闭或移除，且被移除的插件在下次同步时保持移除。Claude Desktop 中作用于整个市场的 `required` 设置才是阻止用户移除插件的那个开关。

Claude Desktop 发送市场 URL 时不会带 `?key=`，而在 `claude_code_marketplace_auth_required` 关闭时，LiteLLM 也不会读取 Desktop 随请求发送的 bearer token，因此 Desktop 只能看到已启用的插件。开启该设置后，Desktop 发送的 bearer token 必须是 LiteLLM 密钥，否则市场返回 `401`。对自动安装插件应使用「启用」而不是把它授予密钥或团队：设置关闭时，启用会使插件变为公开，其名称、描述、压缩包 URL 与 `sha256` 会在 `marketplace.json` 与 `GET /public/skill_hub` 中无需认证即可见。在 Claude Desktop 自身的市场配置中，把条目的 `installationPreference` 留在 `available`，让每插件的取值来决定。Desktop 侧的配置参见 [Per-plugin auto-install from a trusted origin](https://claude.com/docs/third-party/claude-desktop/extensions#per-plugin-auto-install-from-a-trusted-origin)。

:::warning Older Claude Code releases

Claude Code 2.1.119 及更早版本会拒绝任何列有 `archive` 插件的 `marketplace.json`，因此 `claude plugin marketplace add` 与 `claude plugin marketplace update` 对其中每个插件都会失败。2.1.120 至 2.1.223 版本可以添加市场，但在 `archive` 插件上执行 `claude plugin install` 会失败。Claude Code 2.1.224 是首个能安装 `archive` 插件的版本（见 [plugin marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference)）。LiteLLM 只在 `archive` 插件上提供 `installationPreference`，因此该字段不会带来新的破坏。在向市场添加 `archive` 插件之前，请把该市场的所有 Claude Code 用户升级到 2.1.224 或更高版本。Claude Code 会忽略 `installationPreference`，这些用户仍可通过 `/plugin install` 安装插件。

:::

## 插件来源格式

<Tabs>
<TabItem value="github" label="GitHub">

```json
{
  "name": "my-plugin",
  "source": {
    "source": "github",
    "repo": "organization/repository"
  }
}
```

</TabItem>
<TabItem value="url" label="Git URL">

```json
{
  "name": "my-plugin",
  "source": {
    "source": "url",
    "url": "https://github.com/org/repo.git"
  }
}
```

GitLab、Bitbucket 或自托管 git 仓库使用这种格式。

</TabItem>
<TabItem value="git-subdir" label="Git Subdir">

```json
{
  "name": "my-plugin",
  "source": {
    "source": "git-subdir",
    "url": "https://github.com/org/repo.git",
    "path": "plugins/my-plugin"
  }
}
```

插件位于 git 仓库的子目录时使用这种格式。`path` 字段必须是以斜杠分隔的相对路径（只允许字母数字、点、连字符和下划线）。

</TabItem>
<TabItem value="archive" label="Zip Archive">

```json
{
  "name": "my-plugin",
  "source": {
    "source": "archive",
    "url": "https://bucket.s3.amazonaws.com/plugins/my-plugin.zip",
    "sha256": "<optional 64-character hex digest>"
  }
}
```

插件以 zip 文件形式打包并放在任意 HTTPS 主机（例如 S3）上时使用这种格式。`url` 必须使用 HTTPS；`sha256` 一旦设置，必须是该压缩包的 64 字符十六进制摘要。

</TabItem>
</Tabs>

## 示例：搭建内部插件市场

### 1. 创建内部插件

按如下结构组织你的插件仓库：

```
my-company-plugin/
├── plugin.json          # Plugin manifest
├── SKILL.md            # Main skill file
├── skills/             # Additional skills
│   └── helper.md
└── README.md
```

### 2. 通过 API 注册插件

```bash
# Register your internal tools plugin
curl -X POST http://localhost:4000/claude-code/plugins \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "internal-tools",
    "source": {"source": "github", "repo": "mycompany/internal-tools"},
    "version": "1.0.0",
    "description": "Internal development tools and utilities",
    "author": {"name": "Platform Team", "email": "platform@mycompany.com"},
    "category": "internal",
    "keywords": ["internal", "tools", "utilities"]
  }'
```

### 3. 在 Claude Code 中使用

把市场 URL 发给工程师们：

```bash
# One-time setup for each engineer
claude plugin marketplace add http://litellm.internal.company.com/claude-code/marketplace.json

# Install company plugins
claude plugin install internal-tools@litellm
```

## 故障排查

**插件没有出现在市场中**：
- 确认插件在管理界面中处于**启用**状态，或者它已授予你的密钥，并且你添加市场时带了 `?key=`。只有当 `claude_code_marketplace_auth_required` 关闭时 `?key=` 参数才有效；开启后，请像[要求市场携带密钥](#require-a-key-for-the-marketplace)所示，把密钥放进市场来源的 `headers` 里
- 运行 `claude plugin marketplace update litellm` 刷新目录的本地副本

**添加市场时出现 `HTTP 401`**：
- 代理开启了 `claude_code_marketplace_auth_required`，且请求头里没有拿到有效密钥。请像[要求市场携带密钥](#require-a-key-for-the-marketplace)所示，把你的 LiteLLM 密钥加进市场来源的 `headers` 里

**安装失败**：
- 确认工程师的机器能访问该 git 仓库
- 私有仓库需要工程师配置好相应的 git 凭据
- 对 `git-subdir` 来源，检查 `path` 是否与仓库中该技能的目录一致；否则 Claude Code 会报 `Subdirectory '<path>' not found`

**数据库错误**：
- 确认 LiteLLM 代理已连接数据库
- 查看代理日志获取详细错误信息
