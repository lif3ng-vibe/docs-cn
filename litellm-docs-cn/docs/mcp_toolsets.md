import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# MCP 工具集

如需了解直连客户端的 URL 与 LLM 工具选择器，参见 [MCP 配置参考](./mcp_config_reference#endpoint-matrix)。

**工具集**（Toolset）是从一个或多个 MCP（Model Context Protocol）服务器中挑选出的特定工具的命名集合。你不必让智能体访问每个服务器上的全部工具，而是精确挑出它需要的那几个（无论它们分布在哪些服务器上），再用一个统一的名称把它们打包在一起。

## 工作原理

```
                    ┌─────────────────────────────────┐
                    │         MCP Toolset              │
                    │      "devtooling-prod"           │
                    └────────────┬────────────────────┘
                                 │
              ┌──────────────────┴──────────────────┐
              │                                     │
     ┌────────▼────────┐                  ┌────────▼────────┐
     │  CircleCI MCP   │                  │  DeepWiki MCP   │
     │  (10+ tools)    │                  │  (3 tools)      │
     └────────┬────────┘                  └────────┬────────┘
              │                                    │
    ┌─────────┴──────────┐              ┌──────────┴──────────┐
    │ ✓ get_build_logs   │              │ ✓ read_wiki_structure│
    │ ✓ find_flaky_tests │              │ ✓ read_wiki_contents │
    │ ✓ get_pipeline_    │              │ ✗ ask_question       │
    │   status           │              └─────────────────────┘
    │ ✓ run_pipeline     │
    │ ✗ list_followed_   │
    │   projects         │
    └────────────────────┘

        Agent sees exactly 6 tools, nothing more.
```

智能体拿到的不再是横跨两个服务器的 13+ 个工具，而是 6 个：正是它真正需要的那几个。

**为什么这很重要**：
- 更短的工具列表 → 更少的 token、更快的响应、更少的幻觉
- 把 GitHub、Linear、CircleCI 的工具合并为一个命名授权
- 像今天分配 MCP 服务器一样，把它们分配给密钥和团队

---

## 创建工具集

### 1. 进入 MCP 页面

在左侧边栏中点击 **MCP**。

![进入 MCP 页面](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/1a96c713-6a37-4f96-92f1-07bd58c1973c/ascreenshot_23515f386ccc4597b0633987667fe01f_text_export.jpeg)

### 2. 打开 Toolsets 标签页

在 MCP 页面上点击 **Toolsets** 标签页。

![点击 Toolsets 标签页](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/65b6986b-595a-4b28-8fdc-a7b36bc76e59/ascreenshot_ca70c18fe7ec415486f96a6b405bf550_text_export.jpeg)

### 3. 点击 “New Toolset”

![New Toolset 按钮](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/798c55c4-5d6b-4815-a642-70ac9f34f102/ascreenshot_3f144f54a1a944e28454239c837b4e6d_text_export.jpeg)

### 4. 输入名称

输入一个描述性强的 **Toolset Name**，并可选填 **Description**。编辑器左侧显示 **Available Tools**，右侧显示 **Your Toolset**。

![包含名称、描述与服务器分组的新建工具集编辑器](/img/mcp/toolset_editor_name.png)

### 5. 查找并选择工具

点击某个服务器分组展开其工具。可以勾选单个工具，也可以用服务器复选框选中该服务器已加载的全部工具。

使用 **Search tools or servers...** 可按工具名称、工具描述或服务器名称匹配。搜索不区分大小写，并会自动展开匹配的分组。服务器名称匹配时显示该服务器的全部工具；否则每个分组只显示与搜索匹配的工具。

搜索时，**Select all matching** 会把各服务器中匹配的工具全部加入，**Deselect all matching** 则只移除这些匹配的工具。服务器复选框同样只作用于该分组中匹配的工具。这些操作只对已加载的工具生效，因此请等加载指示结束后再操作，才能覆盖所有服务器。

![搜索 build 工具并跨服务器选中匹配工具](/img/mcp/toolset_editor_search.png)

### 6. 检查所选工具

**Your Toolset** 会列出所有已选工具，包括被当前搜索隐藏的工具。修改或清空搜索不会丢失这些选择。点击某个已选工具可将其移除，或点击 **Clear all** 清空全部选择（包括被隐藏的工具）。

一个工具集可以组合来自任意多个服务器的工具。

### 7. 创建工具集

点击 **Create Toolset** 保存。

## 编辑工具集

在 **Toolsets** 标签页中，打开对应行的 **Open toolset actions** 菜单并选择 **Edit**。使用与新建时相同的搜索和选择控件，然后点击 **Save Changes**。

已保存的工具即使当前不可用也保持选中状态。当选中的工具面板无法找到它们时，会标注 **server not found**（服务器已不存在）、**server unreachable**（工具无法加载）或 **tool not found**（服务器响应中没有该工具）。这些标注不会把工具从已保存的选择中移除；如果某个工具已不属于该工具集，请手动移除。

![编辑工具集时选中面板中的不可用工具](/img/mcp/toolset_editor_unavailable.png)

---

## 在 Playground 中使用工具集

创建完成后，你的工具集会与各 MCP 服务器一起出现在 Playground 的 **MCP Servers** 下拉列表中，选择方式完全相同。

### 1. 进入 Playground

![进入 Playground](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/f9d4aa4c-d98e-4767-b98e-aad2890e97ca/ascreenshot_d84239c441bb4e828f229d0c9e079e3f_text_export.jpeg)

![点击 Playground](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/d8a07563-97fe-453a-b974-88da46c87294/ascreenshot_ea494300a536400abb2ea6bf3bdfd5ab_text_export.jpeg)

### 2. 从 MCP Servers 中选择你的工具集

在左侧面板的 **MCP Servers** 下打开下拉列表，选中你的工具集。模型只会看到你纳入其中的那些工具。

![MCP Servers 下拉列表](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/ee8cb38c-c4ff-4b4b-844c-22f2e40832ae/ascreenshot_e300fb39cea0434fb5e3986e912a2b8d_text_export.jpeg)

![打开 MCP 服务器选择器](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/8672070c-5d07-4f63-878c-6fc7dcbc9b65/ascreenshot_326ddd0868224c99a6fa5dab2d144f1f_text_export.jpeg)

![选择工具集](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/955826ad-2bbb-403e-ab26-c1ac03ec2675/ascreenshot_13f837ad53574535986ca7ca5998d34a_text_export.jpeg)

![工具集已选中并生效](https://colony-recorder.s3.amazonaws.com/files/2026-03-22/9a59c3b9-1563-4731-838f-1c35d636ddc9/ascreenshot_c05d8fa5f37a4b3093fc46e26f293b4d_text_export.jpeg)

此时模型能访问的恰好就是工具集里的那些工具，其余一概不可见。

---

## 通过 API 使用工具集

把工具集的路由作为 `server_url` 传入你的 tools 列表即可。LiteLLM 会在服务端解析该路由，因此无需公开 URL。

<Tabs>
<TabItem value="responses" label="Responses API">

```python
import openai

client = openai.OpenAI(
    api_key="your-litellm-key",
    base_url="http://your-proxy/v1",
)

response = client.responses.create(
    model="{{openai_large}}",
    input="What CI/CD tools do you have?",
    tools=[
        {
            "type": "mcp",
            "server_label": "devtooling-prod",
            "server_url": "litellm_proxy/mcp/devtooling-prod",
            "require_approval": "never",
        }
    ],
)
print(response.output_text)
```

</TabItem>
<TabItem value="chat" label="Chat Completions API">

```python
import openai

client = openai.OpenAI(
    api_key="your-litellm-key",
    base_url="http://your-proxy/v1",
)

response = client.chat.completions.create(
    model="{{openai_large}}",
    messages=[{"role": "user", "content": "What CI/CD tools do you have?"}],
    tools=[
        {
            "type": "mcp",
            "server_label": "devtooling-prod",
            "server_url": "litellm_proxy/mcp/devtooling-prod",
            "require_approval": "never",
        }
    ],
)
print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="rest" label="REST">

```bash
curl http://your-proxy/v1/responses \
  -H "Authorization: Bearer your-litellm-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "{{openai_large}}",
    "input": "What CI/CD tools do you have?",
    "tools": [
      {
        "type": "mcp",
        "server_label": "devtooling-prod",
        "server_url": "litellm_proxy/mcp/devtooling-prod",
        "require_approval": "never"
      }
    ]
  }'
```

</TabItem>
</Tabs>

---

## 通过 API 管理工具集

```bash
# 列出所有工具集
curl http://your-proxy/v1/mcp/toolset \
  -H "Authorization: Bearer your-litellm-key"

# 创建工具集
curl -X POST http://your-proxy/v1/mcp/toolset \
  -H "Authorization: Bearer your-litellm-key" \
  -H "Content-Type: application/json" \
  -d '{
    "toolset_name": "devtooling-prod",
    "description": "CircleCI + DeepWiki tools for the dev team",
    "tools": [
      {"server_id": "<circleci-server-id>", "tool_name": "get_build_failure_logs"},
      {"server_id": "<circleci-server-id>", "tool_name": "run_pipeline"},
      {"server_id": "<deepwiki-server-id>", "tool_name": "read_wiki_structure"}
    ]
  }'

# 删除工具集
curl -X DELETE http://your-proxy/v1/mcp/toolset/<toolset_id> \
  -H "Authorization: Bearer your-litellm-key"
```
