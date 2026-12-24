---
title: "Telegram 凭据"
---


Telegram 凭据的文档。在 n8n 中使用这些凭据完成 Telegram 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Telegram](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)
* [Telegram Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-telegramtrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Telegram](https://telegram.org/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API bot access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Telegram 的 Bot API 文档](https://core.telegram.org/bots/api)。

创建和使用机器人的更多信息，参见 [Telegram Bot Features](https://core.telegram.org/bots/features) 文档。

## 使用 API bot access token <a id="using-api-bot-access-token"></a>

配置此凭据需要：

* 机器人的 **Access Token**

生成 access token 的步骤：

1. 与 [BotFather](https://telegram.me/BotFather) 开始聊天。
2. 输入 `/newbot` 命令创建一个新机器人。
3. BotFather 会询问新机器人的名称和用户名：
   * **name**（名称）是机器人显示在联系人详情等处的名称。之后可以修改机器人名称。
   * **username**（用户名）是用于搜索、提及和 t.me 链接的短名称。创建用户名时请遵循以下规则：
     * 长度必须在 5 到 32 个字符之间。
     * 不区分大小写。
     * 只能包含拉丁字母、数字和下划线。
     * 必须以 `bot` 结尾，例如 `tetris_bot` 或 `TetrisBot`。
     * 之后无法修改用户名。
4. 复制 BotFather 生成的机器人 **token**，作为 **Access Token** 添加到 n8n 中。

更多信息参见 [BotFather Create a new bot documentation](https://core.telegram.org/bots/features#creating-a-new-bot)。
