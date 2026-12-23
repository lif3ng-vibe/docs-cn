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

新插件一经添加即处于启用状态。通过开关控制哪些插件出现在公开市场中。启用的插件对所有人可见。被停用的插件只对通过 **Allowed Skills**（`object_permission.skills`）获得授权的密钥或团队可见，详见[私有技能](../skills_gateway.md#私有技能)。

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

## API 参考

### 公开端点（无需认证）

#### GET `/claude-code/marketplace.json`

返回供 Claude Code 发现用的市场目录。不带密钥时只列出启用的插件；带上 `?key=sk-...` 时还会列出授予该密钥或其团队的已停用插件。

```bash
curl http://localhost:4000/claude-code/marketplace.json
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
- 确认插件在管理界面中处于**启用**状态，或者它已授予你的密钥，并且你添加市场时带了 `?key=`
- 运行 `claude plugin marketplace update litellm` 刷新目录的本地副本

**安装失败**：
- 确认工程师的机器能访问该 git 仓库
- 私有仓库需要工程师配置好相应的 git 凭据
- 对 `git-subdir` 来源，检查 `path` 是否与仓库中该技能的目录一致；否则 Claude Code 会报 `Subdirectory '<path>' not found`

**数据库错误**：
- 确认 LiteLLM 代理已连接数据库
- 查看代理日志获取详细错误信息
