---
title: "Page"
---


了解如何在 n8n 中使用 Facebook Trigger 节点的 Page 对象。参考技术文档，把 Facebook Trigger 节点的 Page 对象集成到你的工作流中。

使用此对象在以下情况接收更新：你的主页（Page）资料字段或资料设置发生变更，或有人提及你的主页。触发器本身的更多信息参见 [Facebook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/)。

:::note
**凭据**

本节点的身份验证信息参见 [Facebook App 凭据文档](/integrations/builtin/credentials/facebookapp/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Facebook Trigger 集成](https://n8n.io/integrations/facebook-trigger/) 页面。
:::

## 前置条件 <a id="prerequisites"></a>

在使用此触发器之前，需要先对你的应用和主页做一些配置：

1. 至少一名主页管理员需要向你的应用授予 `manage_pages` 权限。
2. 该主页管理员需要至少拥有 moderator（审核员）权限。否则他们无法收到全部内容。
3. 你还需要把应用添加到你的主页，并且可能需要前往 [Graph API explorer](https://developers.facebook.com/tools/explorer/)，用你的应用 token 执行以下调用：

   ```
   {page-id}/subscribed_apps?subscribed_fields=feed
   ```

## 触发器配置 <a id="trigger-configuration"></a>

使用此对象配置触发器的步骤：

1. 选择 **Credential to connect with**。选择已有的，或新建一个 [Facebook App 凭据](/integrations/builtin/credentials/facebookapp/)。
2. 输入凭据所连接应用的 **APP ID**。更多信息参见 [Facebook App 凭据](/integrations/builtin/credentials/facebookapp/) 文档。
3. **Object** 选择 **Page**。
4. **Field Names or IDs**：默认情况下，节点会使用 `*` 通配符过滤器对所有可用事件触发。如果你想限制事件范围，用 `X` 移除星号，再通过下拉框或表达式选择你感兴趣的更新。选项包括各个资料字段，以及：
   * **Feed**：描述主页 Feed 的大部分变更，包括帖子、点赞、分享等。
   * **Leadgen**：当主页的线索收集（lead generation）设置变更时通知你。
   * **Live Videos**：当主页的直播视频状态变更时通知你。
   * **Mention**：当主页、评论等出现新的提及（mention）时通知你。
   * **Merchant Review**：当主页的商家评价设置变更时通知你。
   * **Page Change Proposal**：当 Facebook 为你的 Facebook 主页提出变更建议时通知你。
   * **Page Upcoming Change**：告知你即将发生在你的 Facebook 主页上的变更。这些变更由 Facebook 提出，可能设有接受或拒绝的截止时间，逾期将自动生效。
   * **Product Review**：当主页的商品评价设置变更时通知你。
   * **Ratings**：当主页的评分变更时通知你，包括新评分，或用户对评分发表评论或作出回应。
   * **Videos**：当主页上某个视频的编码状态变更时通知你。
5. 在 **Options** 中，打开 **Include Values** 开关。未启用该选项时，此对象类型会执行失败。

## 相关资源 <a id="related-resources"></a>

更多信息参见 [Webhooks for Pages](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-pages) 以及 Meta 的 [Page](https://developers.facebook.com/docs/graph-api/webhooks/reference/page/) Graph API 参考文档。
