---
title: "验证用户邮箱"
description: "要求所有新账号都通过邮箱验证。"
---


要求所有新账号都通过邮箱验证。

你可以要求所有新账号都通过邮箱验证。这可以防止恶意管理员注册未经邮箱验证的账号。

## 前提条件 <a id="prerequisites"></a>

* 必须已配置 SMTP，且 n8n 能够发送邮件。

## 如何限制账号注册 <a id="how-to-restrict-account-registration"></a>

把环境变量 `N8N_INVITE_LINKS_EMAIL_ONLY` 设为 `true`。这会锁定你的实例，只有邮箱地址经过验证的用户才能注册。

配置 SMTP 的更多细节请参阅[设置 SMTP](/deploy/host-n8n/configure-n8n/user-management/#step-one-smtp)。

## 相关资源

* [安全](/deploy/host-n8n/configure-n8n/security/)
