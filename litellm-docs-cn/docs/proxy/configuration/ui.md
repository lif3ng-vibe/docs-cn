---
title: 在管理界面中配置 LiteLLM
sidebar_label: UI
description: 在 LiteLLM 管理界面（Admin UI）中配置模型、凭证、虚拟密钥、预算与路由。了解 config.yaml 控制哪些设置。
---

# 在管理界面（Admin UI）中配置 LiteLLM

{/* keep-version-note */}

使用管理界面（Admin UI），你可以在浏览器中管理运行中的 LiteLLM 网关：添加模型、更新提供商（provider）凭证、创建虚拟密钥（virtual key），以及修改受支持的设置。

## 开始之前

将 LiteLLM 连接到 PostgreSQL 并设置 `LITELLM_MASTER_KEY`。这两步参见[数据库配置](../virtual_keys.md#%E8%AE%BE%E7%BD%AE)。全新安装请按[快速上手](../docker_quick_start.md)操作。

打开 `<your-proxy-url>/ui` 并登录。请使用 `proxy_admin` 账户来配置网关；其他[角色](../access_control.md#%E5%85%A8%E5%B1%80%E4%BB%A3%E7%90%86%E8%A7%92%E8%89%B2)权限较少。[管理界面指南](../ui.md)涵盖了登录、管理员账户与访问设置。

## 将模型和设置保存到数据库

在代理环境变量中设置 `STORE_MODEL_IN_DB="True"`，或在 `config.yaml` 中设置 `general_settings.store_model_in_db: true`。此后网关会把 UI 中的模型与受支持的设置存入数据库，并在重启后加载已保存的模型；共享该数据库的其他实例也能使用它们。

保存提供商凭证之后，请保持 `LITELLM_SALT_KEY` 不变。一旦更改该值，LiteLLM 将无法解密这些凭证。配置方法与运行时存储开关参见[数据库模型存储](../model_management.md#%E6%95%B0%E6%8D%AE%E5%BA%93%E6%A8%A1%E5%9E%8B%E4%B8%8E-configyaml-%E6%A8%A1%E5%9E%8B)。

## 常见任务

| 任务 | 指南 |
| --- | --- |
| 添加提供商与模型 | [添加你的第一个模型](../docker_quick_start.md#3-%E6%B7%BB%E5%8A%A0%E7%AC%AC%E4%B8%80%E4%B8%AA%E6%A8%A1%E5%9E%8B) |
| 编辑模型、修改定价或测试连接 | [模型管理](../model_management.md#%E6%9F%A5%E7%9C%8B%E4%B8%8E%E7%BC%96%E8%BE%91%E6%A8%A1%E5%9E%8B) |
| 在多个模型间复用提供商凭证 | [可复用的提供商凭证](../model_management.md#%E5%8F%AF%E5%A4%8D%E7%94%A8%E7%9A%84%E6%8F%90%E4%BE%9B%E5%95%86%E5%87%AD%E6%8D%AE) |
| 为应用创建虚拟密钥 | [创建虚拟密钥](../docker_quick_start.md#5-%E5%88%9B%E5%BB%BA%E8%99%9A%E6%8B%9F%E5%AF%86%E9%92%A5) |
| 设置团队预算 | [团队预算](../team_budgets.md#add-budgets-to-teams) |
| 为密钥或团队设置回退、重试与超时 | [密钥与团队路由器设置](../keys_teams_router_settings.md) |
| 查看网关设置的含义与默认值 | [配置参考](../config_settings.md) |

模型变更之后，可以在其详情页使用 **Test Connection**，或在 Playground 中[发送一条测试消息](../docker_quick_start.md#4-%E5%8F%91%E9%80%81%E6%B5%8B%E8%AF%95%E6%B6%88%E6%81%AF)。数据库中的模型变更无需重启代理即可对新请求生效；代理会通过配置刷新加载已保存的网关设置。参见 [config.yaml 与数据库设置](../configs.md#configyaml-%E4%B8%8E%E6%95%B0%E6%8D%AE%E5%BA%93%E8%AE%BE%E7%BD%AE)。

## 设置同时存在于 YAML 时

在 **v1.103.0 及更高版本**中，`config.yaml` 会控制它在 `general_settings`、`router_settings`、`litellm_settings` 和 `environment_variables` 中声明的键。YAML 中的值优先；若你尝试在 UI 中修改这些键，会得到 HTTP 400。此时请编辑文件并重启或重载代理。要让数据库接管该键，请把它从 YAML 中移除——键被移除后，已保存的数据库值即会生效。

这条规则只适用于上述四个设置区块。代理会同时提供 `model_list` 中的模型与数据库模型：同名的数据库模型只会新增一个部署（deployment），不会替换 YAML 条目。YAML 模型请在文件中编辑或删除。请为模型选定唯一的[事实来源](../model_management.md#%E4%B8%BA%E6%A8%A1%E5%9E%8B%E9%80%89%E5%AE%9A%E5%94%AF%E4%B8%80%E4%BA%8B%E5%AE%9E%E6%9D%A5%E6%BA%90)。

v1.103.0 之前，已保存的数据库设置优先于 YAML。各版本差异详见 [config.yaml 与数据库设置](../configs.md#configyaml-%E4%B8%8E%E6%95%B0%E6%8D%AE%E5%BA%93%E8%AE%BE%E7%BD%AE)。
