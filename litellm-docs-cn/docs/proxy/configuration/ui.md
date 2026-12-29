---
title: 在管理界面中配置 LiteLLM
sidebar_label: UI
description: 在 LiteLLM 管理界面（Admin UI）中配置模型、凭证、虚拟密钥、预算与路由。了解 config.yaml 控制哪些设置。
---

# 在管理界面（Admin UI）中配置 LiteLLM

{/* keep-version-note */}

使用管理界面（Admin UI），你可以在浏览器中管理运行中的 LiteLLM 网关：添加模型、更新提供商（provider）凭证、创建虚拟密钥（virtual key），以及修改受支持的设置。

## 开始之前

将 LiteLLM 连接到 PostgreSQL 并设置 `LITELLM_MASTER_KEY`。这两步参见[数据库配置](../virtual_keys.md#设置)。全新安装请按[快速上手](../docker_quick_start.md)操作。

打开 `<your-proxy-url>/ui` 并登录。请使用 `proxy_admin` 账户来配置网关；其他[角色](../access_control.md#全局代理角色)权限较少。[管理界面指南](../ui.md)涵盖了登录、管理员账户与访问设置。

## 将模型和设置保存到数据库

在代理环境变量中设置 `STORE_MODEL_IN_DB="True"`，或在 `config.yaml` 中设置 `general_settings.store_model_in_db: true`。此后网关会把 UI 中的模型与受支持的设置存入数据库，并在重启后加载已保存的模型；共享该数据库的其他实例也能使用它们。

保存提供商凭证之后，请保持 `LITELLM_SALT_KEY` 不变。一旦更改该值，LiteLLM 将无法解密这些凭证。配置方法与运行时存储开关参见[数据库模型存储](../model_management.md#数据库模型与-configyaml-模型)。

## 常见任务

| 任务 | 指南 |
| --- | --- |
| 添加提供商与模型 | [添加你的第一个模型](../docker_quick_start.md#3-添加第一个模型) |
| 编辑模型、修改定价或测试连接 | [模型管理](../model_management.md#查看与编辑模型) |
| 在多个模型间复用提供商凭证 | [可复用的提供商凭证](../model_management.md#可复用的提供商凭据) |
| 为应用创建虚拟密钥 | [创建虚拟密钥](../docker_quick_start.md#5-创建虚拟密钥) |
| 设置团队预算 | [团队预算](../team_budgets.md#add-budgets-to-teams) |
| 为密钥或团队设置回退、重试与超时 | [密钥与团队路由器设置](../keys_teams_router_settings.md) |
| 查看网关设置的含义与默认值 | [配置参考](../config_settings.md) |

模型变更之后，可以在其详情页使用 **Test Connection**，或在 Playground 中[发送一条测试消息](../docker_quick_start.md#4-发送测试消息)。数据库中的模型变更无需重启代理即可对新请求生效；代理会通过配置刷新加载已保存的网关设置。参见 [config.yaml 与数据库设置](../configs.md#configyaml-与数据库设置)。

## 设置同时存在于 YAML 时

在 **v1.103.0 及更高版本**中，`config.yaml` 会控制它在 `general_settings`、`router_settings`、`litellm_settings` 和 `environment_variables` 中声明的键。YAML 中的值优先；若你尝试在 UI 中修改这些键，会得到 HTTP 400。此时请编辑文件并重启或重载代理。要让数据库接管该键，请把它从 YAML 中移除——键被移除后，已保存的数据库值即会生效。

这条规则只适用于上述四个设置区块。代理会同时提供 `model_list` 中的模型与数据库模型：同名的数据库模型只会新增一个部署（deployment），不会替换 YAML 条目。YAML 模型请在文件中编辑或删除。请为模型选定唯一的[事实来源](../model_management.md#为模型选定唯一事实来源)。

v1.103.0 之前，已保存的数据库设置优先于 YAML。各版本差异详见 [config.yaml 与数据库设置](../configs.md#configyaml-与数据库设置)。
