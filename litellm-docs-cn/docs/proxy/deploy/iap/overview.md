---
title: 身份感知代理
sidebar_label: 身份感知代理
toc_max_heading_level: 2
description: 使用 Cloudflare Access、AWS ALB、Microsoft Entra Application Proxy 或 Google Cloud IAP，把经过验证的企业身份转发给 LiteLLM。
---

import { IngressArchitecture } from '@site/src/components/IngressArchitecture';

# 身份感知代理

{/* keep-version-note */}

身份感知代理（identity-aware proxy）会在把请求转发给 LiteLLM 之前先验证调用方身份，并通过签名 token 或可信请求头传递已验证的身份。LiteLLM 读取该身份并应用用户与团队权限。

这些示例使用 LiteLLM 企业版和已有数据库。请通过[访问管理](../../access_management/inheritance.md)配置用户、团队和模型访问。

通用安装配置参见[身份验证](../../authentication.md)。

## Cloudflare Access {#cloudflare}

使用 Access 验证员工身份，使用 Tunnel 访问私有源站。启用 Require Gateway 后，只有注册到你的 Zero Trust 账号的设备才能连接。

<IngressArchitecture kind="iap-cloudflare" />

### 配置

将员工设备注册到 Cloudflare One Client，模式选择 **Traffic and DNS** 或 **Traffic only**。在 **Zero Trust → Reusable components → Posture checks** 中添加 **Gateway** 检查。让应用、IdP 和团队域名都经由该客户端路由。参见 [Require Gateway](https://developers.cloudflare.com/cloudflare-one/reusable-components/posture-checks/client-checks/require-gateway/)与 [posture routing](https://developers.cloudflare.com/cloudflare-one/reusable-components/posture-checks/)。

为 `llm.corp.example.com` 创建一个自托管（self-hosted）Access 应用，不限制路径。允许与 LiteLLM 团队对应的 IdP 组。例如，下面这条 **Allow** 策略授予两个 Okta 组访问权限：

| 规则 | 选择器 | 值 |
| --- | --- | --- |
| Include | Okta Groups | `litellm-engineering`、`litellm-data-science` |
| Require | Login Methods | 你的 Okta 集成 |
| Require | Gateway | 选择已启用的 Gateway 检查 |

配置 Okta 在 `groups` claim 中返回这些组，并通过 SCIM 推送组信息以填充 **Okta Groups** 选择器。参见 [Cloudflare 的 Okta 配置](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/okta/)。

所有 Require 规则都必须通过。该主机名的每条 Allow 策略都要应用相同的要求。删除 Bypass 策略。Gateway 检查要求使用你组织的客户端连接；仅用 WARP 检查也会放行个人版 WARP。参见 [Access policies](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/)与 [Require Gateway](https://developers.cloudflare.com/cloudflare-one/reusable-components/posture-checks/client-checks/require-gateway/)。

在集群中运行两个 `cloudflared` 副本。对于 token 管理的隧道，从 Kubernetes Secret 读取 `TUNNEL_TOKEN` 并运行 `cloudflared tunnel --no-autoupdate run`。参见[在 Kubernetes 上部署 cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/deployment-guides/kubernetes/)。

将隧道指向 NGINX 的私有 HTTPS 端点：

```yaml title="本地管理的 cloudflared 路由"
ingress:
  - hostname: llm.corp.example.com
    service: https://ingress.internal.example.com:443
    originRequest:
      originServerName: ingress.internal.example.com
      caPool: /etc/cloudflared/origin-ca.pem
      noTLSVerify: false
      access:
        required: true
        teamName: YOUR_CLOUDFLARE_TEAM
        audTag: [ACCESS_APPLICATION_AUD]
  - service: http_status:404
```

对于远程管理的隧道，在其发布的应用路由中设置相同的 origin 选项。参见 [Tunnel origin settings](https://developers.cloudflare.com/tunnel/reference/origin-parameters/)。

### 身份转发

Access 在 `Cf-Access-Jwt-Assertion` 中发送签名的 JWT，`cloudflared` 会原样转发。

使用带有 `groups` scope 的 Okta 自定义授权服务器，并在 Cloudflare 的 [Okta 集成](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/okta/)中设置其 **Authorization Server ID**。在 **OIDC Claims** 下添加 `groups`，这样 Access 会把它作为 `custom.groups` 写入 JWT。将 Okta claim 限定为你的 LiteLLM 组。参见 [custom OIDC claims](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/generic-oidc/#custom-oidc-claims)。

创建 ID 为 `litellm-engineering` 和 `litellm-data-science` 的 LiteLLM 团队，然后为其分配[模型权限与预算](../../access_management/jwt_permissions.md#control-model-access-with-teams)。组值必须与团队 ID 一致。

NGINX 会加上 LiteLLM 期望的 `Bearer` 前缀。在其代理 LiteLLM 的 HTTPS location 中加入以下指令：

```nginx
if ($http_cf_access_jwt_assertion = "") { return 401; }
proxy_set_header X-LiteLLM-IAP-Token "Bearer $http_cf_access_jwt_assertion";
proxy_set_header Authorization "";
proxy_set_header litellm_user_api_key "";
```

保持[后端证书校验](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_ssl_verify)开启，并禁用[响应缓冲](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffering)。

配置 LiteLLM 校验 JWT 并映射其中的 claim：

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_key_header_name: X-LiteLLM-IAP-Token
  litellm_jwtauth:
    user_id_jwt_field: sub
    user_email_jwt_field: email
    team_ids_jwt_field: custom.groups
    user_id_upsert: true
    enforce_team_based_model_access: true
    fallback_to_db_teams: false
```

```bash
export JWT_PUBLIC_KEY_URL=https://YOUR_TEAM.cloudflareaccess.com/cdn-cgi/access/certs
export JWT_ISSUER=https://YOUR_TEAM.cloudflareaccess.com
export JWT_AUDIENCE=ACCESS_APPLICATION_AUD
```

LiteLLM 会校验 JWT 并应用所映射团队的权限。保持数据库团队回退关闭，且不要设置 `team_id_default`，这样不带团队 claim 的请求会被拒绝。当自定义 claim 超出其 token 大小限制时，Access 可能将其省略。请把组列表限制在 LiteLLM 团队范围内。参见 [Access token claims](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/application-token/)与 [LiteLLM 用户与团队映射](../../jwt_user_team_auth.md)。

## AWS Application Load Balancer {#aws}

使用内部 ALB 通过 JWT 校验来验证应用请求。企业客户端通过 VPN、Direct Connect 或经批准的私有接入访问它。只允许 ALB 安全组访问 LiteLLM。

<IngressArchitecture kind="iap-aws" />

### 配置

使用 HTTPS 监听器。配置 IdP 签发使用 2048 位 RSA 密钥签名的 RS256 token，客户端通过 `Authorization: Bearer` 发送该 token。将以下 actions 保存为 `actions-jwt.json`：

```json title="actions-jwt.json"
[
  {
    "Type": "jwt-validation",
    "Order": 1,
    "JwtValidationConfig": {
      "JwksEndpoint": "https://idp.example.com/.well-known/jwks.json",
      "Issuer": "https://idp.example.com",
      "AdditionalClaims": [
        {"Name": "aud", "Format": "single-string", "Values": ["litellm-proxy"]},
        {"Name": "scope", "Format": "space-separated-values", "Values": ["llm:invoke"]}
      ]
    }
  },
  {
    "Type": "forward",
    "Order": 2,
    "TargetGroupArn": "EXISTING_TARGET_GROUP_ARN"
  }
]
```

替换 issuer、JWKS URL、claim 值和目标组。如果 IdP 把 audience 放在数组里，`aud` 请使用 `string-array`。将这些 actions 应用到 API 规则：

```bash
aws elbv2 modify-rule \
  --rule-arn "$API_RULE_ARN" \
  --actions file://actions-jwt.json
```

该命令会替换规则现有的 action 列表。保留你需要的加权目标或会话保持（stickiness）设置。保护好每条 API 路由，并移除未受保护的默认转发。ALB 要求 JWKS 端点可通过公网 HTTPS 访问，密钥不超过 10 个，响应不超过 150 KB。参见 [ALB JWT validation](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/listener-verify-jwt.html)、[claim formats](https://docs.aws.amazon.com/elasticloadbalancing/latest/APIReference/API_JwtValidationActionAdditionalClaim.html)与 [modify-rule](https://docs.aws.amazon.com/cli/latest/reference/elbv2/modify-rule.html)。

### 身份转发

ALB 校验 token 后原样转发原始 `Authorization` 请求头。在 LiteLLM 现有的 [JWT 配置](../../token_auth.md)中使用相同的 issuer、audience 和 JWKS 端点：

```bash
export JWT_PUBLIC_KEY_URL=https://idp.example.com/.well-known/jwks.json
export JWT_ISSUER=https://idp.example.com
export JWT_AUDIENCE=litellm-proxy
```

将校验通过的 claim 映射到 [LiteLLM 用户与团队](../../jwt_user_team_auth.md)。ALB 的 scope 检查控制对路由的访问，LiteLLM 则应用模型权限与预算。

ALB 不会校验 HTTPS 目标的证书。请把目标访问限制在 ALB 范围内。如果你的策略要求该检查，请使用会校验后端证书的 ingress。参见 [ALB target group protocols](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html)。

## Microsoft Entra Application Proxy {#azure}

使用 Microsoft Entra Application Proxy 验证员工身份，并通过专用网络连接器访问 LiteLLM。保持源站私有，并通过条件访问（Conditional Access）强制执行你的公司设备与访问策略。

<IngressArchitecture kind="iap-azure" />

### 配置

此配置需要 Microsoft Entra ID P1 或 P2。在两台能访问 LiteLLM 的主机上安装专用网络连接器。在 **Entra ID → Enterprise apps → New application** 中选择 **Add an on-premises application** 并填写：

| 设置 | 值 |
| --- | --- |
| Name | `LiteLLM` |
| Internal URL | `https://identity.internal.example.com/`，即你的私有 NGINX ingress |
| External URL | `https://llm.corp.example.com/`，配合你的自定义域名证书和 DNS |
| Pre Authentication | Microsoft Entra ID |
| Connector Group | 包含这两个连接器的组 |
| Validate Backend TLS Certificate | 已启用 |
| User assignment | 经批准的员工或组 |

对于新应用，打开 **Permissions** 并为委托的 `User.Read` 权限授予管理员同意。按照 [Application Proxy 设置](https://learn.microsoft.com/en-us/entra/identity/app-proxy/application-proxy-add-on-premises-application)与[自定义域名配置](https://learn.microsoft.com/en-us/entra/identity/app-proxy/how-to-configure-custom-domain)操作。

用条件访问策略作用于这个企业应用。在 **Grant** 下选择 **Require device to be marked as compliant**。沿用你现有的 Intune 合规策略，先在仅报告（report-only）模式下测试，再启用策略。参见[设备合规配置](https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance)。

### 身份转发

在 **Single sign-on → Header-based → Headers → Add new header** 下选择 **Attribute**，并添加以下映射：

| 请求头 | Entra 用户属性 |
| --- | --- |
| `X-LiteLLM-User-ID` | `user.objectid` |
| `X-LiteLLM-User-Email` | `user.mail` |

为每个已分配用户填充邮箱属性。只允许连接器主机访问源站。这些是可信代理请求头，不是签名的 JWT。参见 [Entra header-based SSO](https://learn.microsoft.com/en-us/entra/identity/app-proxy/application-proxy-configure-single-sign-on-with-headers)。

在私有 NGINX ingress 上，拒绝缺失身份请求头的请求，并提供经批准的 LiteLLM 团队。在其现有 HTTPS location 中加入以下指令：

```nginx
if ($http_x_litellm_user_id = "") { return 401; }
if ($http_x_litellm_user_email = "") { return 401; }
proxy_set_header X-LiteLLM-User-ID $http_x_litellm_user_id;
proxy_set_header X-LiteLLM-User-Email $http_x_litellm_user_email;
proxy_set_header X-LiteLLM-Team-ID corporate-api;
proxy_set_header Authorization "";
proxy_set_header litellm_user_api_key "";
```

在 LiteLLM 中创建 `corporate-api` 团队并配置其模型访问和预算。只允许连接器主机访问 NGINX，也只允许 NGINX 访问 LiteLLM。保持后端 TLS 校验开启。配置 LiteLLM 原生的可信请求头认证：

```yaml title="config.yaml"
general_settings:
  enable_oauth2_proxy_auth: true
  trusted_proxy_ranges: ["10.20.1.10/32"]
  oauth2_config_mappings:
    user_id: X-LiteLLM-User-ID
    user_email: X-LiteLLM-User-Email
    team_id: X-LiteLLM-Team-ID
```

将 CIDR 替换为 LiteLLM 看到的 NGINX 直连对端地址。LiteLLM 无需客户端 LiteLLM 密钥即可接受转发的用户和团队。此模式请与 `custom_auth` 和 `enable_jwt_auth` 分开使用。

Entra 应用分配决定谁能连接。在此模式下，缺少 LiteLLM 用户记录本身并不会拒绝访问。固定团队会选用已保存的模型与预算策略，不要接受客户端提供的团队或角色。参见 [LiteLLM 配置](../../config_settings.md)与[可信请求头实现](https://github.com/BerriAI/litellm/blob/main/litellm/proxy/auth/oauth2_proxy_hook.py)。

Application Proxy 支持用户登录和委托的用户访问，不为无人值守的服务主体（service principal）提供此流程。参见 [Microsoft 的 API 访问指南](https://learn.microsoft.com/en-us/entra/identity/app-proxy/application-proxy-secure-api-access)。

## Google Cloud IAP {#gcp}

在 [GCP 架构](../cloud/gcp.md)的内部 Application Load Balancer 上启用 IAP。企业客户端通过 Cloud VPN 或 Cloud Interconnect 访问其私有地址。

<IngressArchitecture kind="iap-gcp" />

### 配置

将这些值设置为你自己的项目、区域和部署名称前缀。本示例在私有 ingress 改造后仍沿用模块的 `-gateway-bs`、`-backend-bs` 和 `-ui-bs` 命名：

```bash
export PROJECT_ID=YOUR_PROJECT_ID
export REGION=us-central1
export LITELLM_NAME=litellm-prod

gcloud services enable iap.googleapis.com --project "$PROJECT_ID"

for COMPONENT in gateway backend ui
do
  BACKEND_SERVICE="${LITELLM_NAME}-${COMPONENT}-bs"
  gcloud compute backend-services update "$BACKEND_SERVICE" \
    --project "$PROJECT_ID" --region "$REGION" --iap=enabled

  gcloud iap web add-iam-policy-binding \
    --project "$PROJECT_ID" --region "$REGION" \
    --resource-type=backend-services --service="$BACKEND_SERVICE" \
    --member="group:litellm-users@example.com" \
    --role=roles/iap.httpsResourceAccessor
done
```

这会授予该组访问每个受保护后端的权限。参见[区域级 IAP 配置](https://docs.cloud.google.com/iap/docs/enabling-compute-howto)与 [IAP IAM 绑定](https://docs.cloud.google.com/sdk/gcloud/reference/iap/web/add-iam-policy-binding)。

对于三个 Cloud Run 服务，[创建 IAP 服务代理](https://docs.cloud.google.com/sdk/gcloud/reference/beta/services/identity/create)并授予其访问权限：

```bash
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
gcloud beta services identity create --service=iap.googleapis.com --project "$PROJECT_ID"

for COMPONENT in gateway backend ui
do
  SERVICE="${LITELLM_NAME}-${COMPONENT}"
  gcloud run services add-iam-policy-binding "$SERVICE" \
    --project "$PROJECT_ID" --region "$REGION" \
    --member="serviceAccount:service-${PROJECT_NUMBER}@gcp-sa-iap.iam.gserviceaccount.com" \
    --role=roles/run.invoker

  gcloud run services remove-iam-policy-binding "$SERVICE" \
    --project "$PROJECT_ID" --region "$REGION" \
    --member=allUsers --role=roles/run.invoker

  gcloud run services update "$SERVICE" \
    --project "$PROJECT_ID" --region "$REGION" \
    --ingress=internal --invoker-iam-check --no-default-url
done
```

移除命令针对模块已有的 `allUsers` 授权；如果已移除可跳过。同时移除任何 `allAuthenticatedUsers` 的 invoker 授权。请把这些设置保留在你的 Terraform fork 中，以便后续 apply 时不会丢失。参见 [IAP with Cloud Run](https://docs.cloud.google.com/iap/docs/enabling-cloud-run)与 [Cloud Run ingress 与 IAM 参数](https://docs.cloud.google.com/sdk/gcloud/reference/run/services/update)。对于 GKE 或 VM 后端，请将访问限制为仅内部负载均衡器及必要的健康检查。

### 身份转发

IAP 在 `x-goog-iap-jwt-assertion` 中发送调用方的签名身份。在 LiteLLM 前放置一个私有 NGINX 适配层。对于 Cloud Run，只暴露 NGINX 的 `8080` 端口：在 `0.0.0.0:8080` 上以 HTTP 监听，并代理到 LiteLLM 在 `localhost` 上的既有端口。从 LiteLLM 容器上移除暴露的端口。参见 [Cloud Run 端口要求](https://docs.cloud.google.com/run/docs/container-contract#port)。

在 NGINX 的 proxy location 中加入以下指令：

```nginx
if ($http_x_goog_iap_jwt_assertion = "") { return 401; }
proxy_set_header X-LiteLLM-IAP-Token "Bearer $http_x_goog_iap_jwt_assertion";
proxy_set_header Authorization "";
proxy_set_header litellm_user_api_key "";
```

LiteLLM 会校验该签名断言。请把访问限制在 IAP 路径上，禁用响应缓冲；对于独立部署的 NGINX 主机，保持后端 TLS 校验开启。

在你现有的 LiteLLM JWT 配置中加入以下字段：

```yaml title="config.yaml"
general_settings:
  enable_jwt_auth: true
  litellm_key_header_name: X-LiteLLM-IAP-Token
  litellm_jwtauth:
    user_id_jwt_field: sub
    user_email_jwt_field: email
```

```bash
export JWT_PUBLIC_KEY_URL=https://www.gstatic.com/iap/verify/public_key-jwk
export JWT_ISSUER=https://cloud.google.com/iap
export JWT_AUDIENCE=SIGNED_HEADER_JWT_AUDIENCE
```

在 IAP 中，打开受保护 API 后端的 **More → Signed Header JWT Audience** 并复制该值。它标识后端资源，不要把 OAuth 客户端 ID 当作这个 audience。每个单独受保护的 LiteLLM 后端都应配置各自的 audience。

通过[用户与团队映射](../../jwt_user_team_auth.md)映射 `sub` 和 `email`，并使用 [claim 校验器](../../jwt_auth_reference.md#custom-jwt-validate)要求 `sub` 非空。参见 [IAP signed headers](https://docs.cloud.google.com/iap/docs/signed-headers-howto)与 [Cloud Run ingress 容器](https://docs.cloud.google.com/run/docs/configuring/services/containers)。

也可以直接在 Cloud Run 服务上启用 IAP。保持其 ingress 私有，并使用该服务的 signed-header audience。IAP 只能在 Cloud Run 或负载均衡器其中一处启用，不能两处同时启用。
