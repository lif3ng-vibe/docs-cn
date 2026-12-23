---
title: mTLS 客户端认证
sidebar_label: mTLS 客户端认证
toc_max_heading_level: 2
description: 在 ingress 校验客户端证书，把工作负载身份转发给 LiteLLM，并对 API 请求应用虚拟密钥权限。
---

import { IngressArchitecture } from '@site/src/components/IngressArchitecture';

# mTLS 客户端认证

{/* keep-version-note */}

对持有你 PKI 证书的服务、代理（agent）和客户端应用使用双向 TLS（mTLS）。ingress 校验每张证书，并把证书身份转发给 LiteLLM，用于用量统计和访问策略。

这些示例使用客户端证书和 [LiteLLM 虚拟密钥（virtual key）](../virtual_keys.md)。证书标识工作负载，密钥则控制其用户、团队、模型和预算。对于只发送证书的客户端，可在 [ingress 处把每个工作负载映射到自己的密钥](https://docs.litellm.ai/docs/proxy/deploy/mtls#certificate-only-clients)。

在私有 DNS 中使用专用的 API 主机名，例如 `llm-api.example.com`。客户端通过公司网络、VPN 或私有专线连接。只允许 ingress 访问 LiteLLM，Admin UI 的访问入口单独保留。

## 配置 LiteLLM 身份映射 {#configure-litellm-identity}

在 `config.yaml` 中加入以下映射：

```yaml
general_settings:
  user_header_mappings:
    - header_name: x-mtls-client-id
      litellm_user_role: customer
```

该映射把工作负载身份存入 LiteLLM 的[客户 ID 字段](../customers.md)，用于用量统计和访问策略。该字段可以标识一个服务、代理或应用，虚拟密钥则决定对应的 LiteLLM 用户和团队。

下文每个 ingress 都会覆写 `X-MTLS-Client-ID`，并移除 `X-LiteLLM-Customer-ID` 与 `X-LiteLLM-End-User-ID`。这些标准请求头的优先级高于该映射。AWS、NGINX、HAProxy 和 Kong 会把已批准的证书映射为工作负载别名；Azure 和 GCP 则转发通过 CA 校验的证书中的 ID。

关闭绕过 ingress 的其他监听器、node port 和默认服务 URL。将该策略应用于 API 主机名上的每条路由。这些示例只暴露 `/v1/` 并保留 `Authorization`。

后端 HTTPS 与前端 mTLS 分开配置。LiteLLM 的 [`--ssl_certfile_path` 与 `--ssl_keyfile_path` 选项](../cli.md#ssltls-%E9%85%8D%E7%BD%AE)提供其服务器证书和私钥，但这些参数不配置客户端证书校验。

## AWS Application Load Balancer

使用带 HTTPS 监听器的**内部 ALB** 和私有的 NGINX 目标组。ALB 校验客户端证书，NGINX 则把校验后的证书字段映射为工作负载别名，再转发给 LiteLLM。

<IngressArchitecture kind="mtls-aws" />

### 配置

将 PEM 格式的客户端 CA 证书包上传到 S3，然后创建信任库（trust store）：

```bash
TRUST_STORE_ARN=$(aws elbv2 create-trust-store \
  --name litellm-clients \
  --ca-certificates-bundle-s3-bucket "$CA_BUCKET" \
  --ca-certificates-bundle-s3-key certificates/client-ca-bundle.pem \
  --query 'TrustStores[0].TrustStoreArn' --output text)
```

信任库生效后，将其挂到 HTTPS 监听器上：

```bash
aws elbv2 modify-listener \
  --listener-arn "$LISTENER_ARN" \
  --mutual-authentication "Mode=verify,TrustStoreArn=$TRUST_STORE_ARN,IgnoreClientCertificateExpiry=false"
```

`verify` 会让 ALB 校验客户端证书。Passthrough 模式只转发证书信息、不做该校验。参见 [AWS 的 mTLS 配置](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/configuring-mtls-with-elb.html)。

### 身份转发

将以下配置放入 NGINX 的 `http` 块。把 issuer 和 serial 替换为已批准证书的 [ALB 请求头取值](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/mutual-authentication.html#mutual-authentication-http-headers)，把示例子网替换为 ALB 子网，安全组也必须只允许 ALB 安全组访问。

```nginx
map "$http_x_amzn_mtls_clientcert_issuer|$http_x_amzn_mtls_clientcert_serial_number" $mtls_client_id {
    default "";
    "CN=WorkloadCA,O=Example|01" billing-worker;
}

server {
    listen 443 ssl;
    server_name mtls-mapper.internal;
    ssl_certificate /etc/nginx/tls/server-chain.pem;
    ssl_certificate_key /etc/nginx/tls/server-key.pem;
    allow 10.20.0.0/24;
    deny all;

    location /v1/ {
        if ($mtls_client_id = "") { return 403; }
        proxy_pass https://litellm.internal:4000;
        proxy_ssl_server_name on;
        proxy_ssl_name litellm.internal;
        proxy_ssl_trusted_certificate /etc/nginx/tls/origin-ca.pem;
        proxy_ssl_verify on;
        proxy_ssl_verify_depth 3;
        proxy_set_header Host litellm.internal;
        proxy_set_header Authorization $http_authorization;
        proxy_set_header X-MTLS-Client-ID $mtls_client_id;
        proxy_set_header X-LiteLLM-Customer-ID "";
        proxy_set_header X-LiteLLM-End-User-ID "";
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_buffering off;
        proxy_read_timeout 300s;
        proxy_next_upstream off;
    }

    location = /ingress-health { return 200; }
    location / { return 404; }
}
```

保留 NGINX 基于直连来源 IP 的检查，不要在这个 mapper 上配置 `real_ip_header`。为空、重复或未列出的 issuer/serial 组合都无法通过映射。LiteLLM 会把 `billing-worker` 记录为工作负载 ID。

将目标组的健康检查路径设为 `/ingress-health`，并把 ALB 监听器规则限定在 `/v1/*`。该探针检查的是 NGINX，LiteLLM 的 readiness 需单独监控。

**ALB 会加密 HTTPS 后端流量，但不会校验后端证书。** 如果你的策略要求校验源站身份，请选择会校验源站证书的 ingress。参见 [ALB target group protocols](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html)。

## Azure Application Gateway

使用带私有前端 IP、HTTPS 监听器和私有 LiteLLM 后端的 Application Gateway **Standard_v2 或 WAF_v2**。

<IngressArchitecture kind="mtls-azure" />

### 配置

配置[严格 mTLS](https://learn.microsoft.com/en-us/azure/application-gateway/mutual-authentication-overview)：

1. 打开 **SSL settings**，添加一个 SSL profile，并选择 **Client Authentication**。
2. 将每条受信任的客户端 CA 链放在一个 PEM 或 CER 文件中上传，包含根证书和中间证书。
3. 打开 API 的 HTTPS 监听器，启用 **SSL Profile** 并选择该 profile。
4. 将 `/v1/*` 路由到私有后端。在 **Backend settings** 中选择 HTTPS，主机名要与后端证书匹配，必要时上传私有根 CA，并保持证书链、有效期和 SNI 校验开启。

参见[门户配置](https://learn.microsoft.com/en-us/azure/application-gateway/mutual-authentication-portal)与[后端 TLS 设置](https://learn.microsoft.com/en-us/azure/application-gateway/configuration-http-settings)。将源站访问限制在 Application Gateway 子网内，并为其私有后端单独配置健康探针。

### 身份转发

创建一个重写集（rewrite set），把校验后的 issuer 和 serial 合成为一个工作负载 ID 转发。空值用于移除竞争请求头：

```bash
az network application-gateway rewrite-rule set create \
  --resource-group "$RESOURCE_GROUP" --gateway-name "$APP_GATEWAY" \
  --name litellm-mtls

az network application-gateway rewrite-rule create \
  --resource-group "$RESOURCE_GROUP" --gateway-name "$APP_GATEWAY" \
  --rule-set-name litellm-mtls --name verified-client --sequence 100 \
  --request-headers \
    'X-MTLS-Client-ID={var_client_certificate_issuer}|{var_client_certificate_serial}' \
    'X-LiteLLM-Customer-ID=' \
    'X-LiteLLM-End-User-ID='

az network application-gateway rule update \
  --resource-group "$RESOURCE_GROUP" --gateway-name "$APP_GATEWAY" \
  --name "$API_ROUTING_RULE" --rewrite-rule-set litellm-mtls
```

这条挂载命令针对基本路由规则。基于路径的规则请把重写集挂到 API 的 URL path-map 规则上。如果已有重写集，把这些 action 合并进去。使用通用 LiteLLM 配置时，`issuer|serial` 就成为工作负载 ID，证书更换后 ID 也会变化。如果需要稳定的别名，请像 AWS 示例那样使用私有 mapper。参见 [rewrite commands](https://learn.microsoft.com/en-us/cli/azure/network/application-gateway/rewrite-rule?view=azure-cli-latest)与 [certificate variables](https://learn.microsoft.com/en-us/azure/application-gateway/rewrite-http-headers-url)。

## Google Cloud Application Load Balancer

使用已有带私有 HTTPS 前端的**区域级内部 Application Load Balancer**。启用 Compute Engine、Certificate Manager、Network Security 和 Network Services API，并获取[所需的 IAM 权限](https://docs.cloud.google.com/load-balancing/docs/https/setting-up-mtls-ccm#permissions)。

<IngressArchitecture kind="mtls-gcp" />

### 配置

在 **Certificate Manager → Trust Configs** 中，在负载均衡器所在区域创建 `litellm-clients`。上传根证书作为信任锚（trust anchor）以及各中间 CA。直接使用 CA 信任库，不要添加证书白名单例外。

将以下内容保存为 `server-tls-policy.yaml`，并替换 `PROJECT_ID` 和 `REGION`：

```yaml
name: litellm-mtls
mtlsPolicy:
  clientValidationMode: REJECT_INVALID
  clientValidationTrustConfig: projects/PROJECT_ID/locations/REGION/trustConfigs/litellm-clients
```

```bash
gcloud network-security server-tls-policies import litellm-mtls \
  --source=server-tls-policy.yaml --location="$REGION"

gcloud compute target-https-proxies export "$HTTPS_PROXY" \
  --destination=target-proxy.yaml --region="$REGION"
```

保留导出的 proxy 中证书和 URL map 的设置，并在 `target-proxy.yaml` 中加入以下顶层字段：

```yaml
serverTlsPolicy: //networksecurity.googleapis.com/projects/PROJECT_ID/locations/REGION/serverTlsPolicies/litellm-mtls
```

导入 proxy，然后导出其现有的 URL map：

```bash
gcloud compute target-https-proxies import "$HTTPS_PROXY" \
  --source=target-proxy.yaml --region="$REGION"

gcloud compute url-maps export "$URL_MAP" \
  --destination=url-map.yaml --region="$REGION"
```

### 身份转发

在 `url-map.yaml` 中加入以下顶层 `headerAction`。与已有的 header action 合并，并保留导出的路由规则：

```yaml
headerAction:
  requestHeadersToAdd:
    - headerName: X-MTLS-Client-ID
      headerValue: "{client_cert_sha256_fingerprint}"
      replace: true
  requestHeadersToRemove:
    - X-LiteLLM-Customer-ID
    - X-LiteLLM-End-User-ID
```

```bash
gcloud compute url-maps import "$URL_MAP" \
  --source=url-map.yaml --region="$REGION"
```

`REJECT_INVALID` 会拒绝缺失或无效的客户端证书。URL map 会把传入的身份请求头替换为校验通过证书的 Base64 编码 SHA-256 指纹。通用 LiteLLM 配置直接用该指纹作为工作负载 ID，证书更换后 ID 也会变化。内部负载均衡器使用 URL map 的 header action，而不是后端服务的自定义请求头。参见[前端 mTLS 配置](https://docs.cloud.google.com/load-balancing/docs/https/setting-up-mtls-ccm)与[内部负载均衡器 header action](https://docs.cloud.google.com/load-balancing/docs/l7-internal/custom-headers)。

前端 mTLS 不会配置后端认证。受支持的后端请配置[后端认证 TLS（backend authenticated TLS）](https://docs.cloud.google.com/load-balancing/docs/backend-authenticated-tls-backend-mtls)，并使用独立的后端信任配置和认证配置。仅选择 HTTPS 并不会校验源站证书。请用防火墙规则限制后端访问。对于 Cloud Run，[将 ingress 设为 internal](https://docs.cloud.google.com/run/docs/securing/ingress)、禁用默认服务 URL，并移除直接的域名映射。

## NGINX

<IngressArchitecture kind="mtls-nginx" />

### 配置

将以下两个块放入 NGINX 的 `http` 配置。把示例中的 issuer 和 serial 替换为已批准客户端证书的取值。源站必须以 HTTPS 提供 `litellm.internal` 的证书。

```nginx
map "$ssl_client_i_dn|$ssl_client_serial" $mtls_client_id {
    default "";
    "CN=WorkloadCA,O=Example|01" billing-worker;
}

server {
    listen 443 ssl;
    server_name llm-api.example.com;
    ssl_certificate /etc/nginx/tls/server-chain.pem;
    ssl_certificate_key /etc/nginx/tls/server-key.pem;
    ssl_client_certificate /etc/nginx/tls/client-ca.pem;
    ssl_verify_client on;
    ssl_verify_depth 3;

    location /v1/ {
        if ($mtls_client_id = "") { return 403; }
        proxy_pass https://litellm.internal:4000;
        proxy_ssl_server_name on;
        proxy_ssl_name litellm.internal;
        proxy_ssl_trusted_certificate /etc/nginx/tls/origin-ca.pem;
        proxy_ssl_verify on;
        proxy_ssl_verify_depth 3;
        proxy_set_header Host litellm.internal;
        proxy_set_header Authorization $http_authorization;
        proxy_set_header X-MTLS-Client-ID $mtls_client_id;
        proxy_set_header X-LiteLLM-Customer-ID "";
        proxy_set_header X-LiteLLM-End-User-ID "";
        proxy_set_header X-Forwarded-Proto https;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_buffering off;
        proxy_read_timeout 300s;
        proxy_next_upstream off;
    }

    location / { return 404; }
}
```

### 身份转发

根据你的 CA 链调整校验深度，用 `nginx -t` 校验后重新加载。`proxy_set_header` 的空值会移除传入的请求头。参见 [certificate variables](https://nginx.org/en/docs/http/ngx_http_ssl_module.html#variables)、[map directive](https://nginx.org/en/docs/http/ngx_http_map_module.html#map)与 [header rules](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_set_header)。源站只允许 NGINX 访问。

<details id="certificate-only-clients">
<summary>仅使用证书、不接受客户端密钥</summary>

若只凭证书认证客户端，请在 ingress 处为每个工作负载保留一个虚拟密钥，并把校验得到的工作负载 ID 映射到该密钥。不要使用主密钥，也不要让所有客户端共用一个密钥。

对于 NGINX，在 `http` 块中的证书 map 旁边加入以下 map：

```nginx
map $mtls_client_id $mtls_litellm_key {
    default "";
    include /run/secrets/litellm-workload-keys.map;
}
```

以受限权限挂载该密钥文件，格式为 `billing-worker sk-WORKLOAD_VIRTUAL_KEY;`。

在现有 `/v1/` location 中，用以下指令替换 `Authorization` 指令。证书检查、身份请求头规则和后端 TLS 设置保持不变：

```nginx
if ($mtls_litellm_key = "") { return 403; }
proxy_set_header Authorization "";
proxy_set_header litellm_user_api_key "";
proxy_set_header X-MTLS-LiteLLM-Key "Bearer $mtls_litellm_key";
```

在同一份 LiteLLM 配置中加入[自定义密钥请求头](../virtual_keys.md#%E5%9C%A8%E8%87%AA%E5%AE%9A%E4%B9%89%E8%AF%B7%E6%B1%82%E5%A4%B4%E4%B8%AD%E4%BC%A0%E9%80%92-litellm-%E5%AF%86%E9%92%A5)：

```yaml
general_settings:
  litellm_key_header_name: x-mtls-litellm-key
  user_header_mappings:
    - header_name: x-mtls-client-id
      litellm_user_role: customer
```

每次修改密钥映射后都要重载 NGINX，并验证被吊销的密钥确实失效。

</details>

## HAProxy

使用支持 OpenSSL 的 HAProxy 构建。`server.pem` 包含服务器证书链和私钥。私有源站以 HTTPS 提供服务。

<IngressArchitecture kind="mtls-haproxy" />

### 配置

创建 `/etc/haproxy/mtls-clients.map`，每行把一张已批准证书的 SHA-256 指纹映射为一个工作负载 ID。使用不带冒号的小写十六进制：

```text
CLIENT_CERT_SHA256_HEX billing-worker
```

```text
defaults
    mode http
    timeout connect 10s
    timeout client 300s
    timeout server 300s
    retries 0

frontend litellm_api
    bind :443 ssl crt /etc/haproxy/server.pem ca-file /etc/haproxy/client-ca.pem verify required
    http-request deny deny_status 404 unless { path_beg /v1/ }
    http-request set-var(txn.mtls_client_id) ssl_c_der,sha2(256),hex,lower,map(/etc/haproxy/mtls-clients.map)
    http-request deny deny_status 403 unless { var(txn.mtls_client_id) -m found }
    http-request set-header X-MTLS-Client-ID %[var(txn.mtls_client_id)]
    http-request del-header X-LiteLLM-Customer-ID
    http-request del-header X-LiteLLM-End-User-ID
    http-request set-header X-Forwarded-Proto https
    default_backend litellm_origin

backend litellm_origin
    http-request set-header Host litellm.internal
    server litellm litellm.internal:4000 ssl verify required ca-file /etc/haproxy/origin-ca.pem sni str(litellm.internal) verifyhost litellm.internal
```

### 身份转发

用 `haproxy -c -f /etc/haproxy/haproxy.cfg` 校验后重新加载。`set-header` 会替换客户端提供的工作负载 ID。后端会校验源站证书并转发 `Authorization`。源站只允许 HAProxy 访问。参见[客户端证书认证](https://www.haproxy.com/documentation/haproxy-configuration-tutorials/security/authentication/client-certificate-authentication/)与[配置参考](https://docs.haproxy.org/3.2/configuration.html)。

## Kong Gateway

[`mtls-auth` 插件需要 Kong Gateway Enterprise](https://developer.konghq.com/plugins/mtls-auth/)。为 `llm-api.example.com` 配置私有 HTTPS 监听，并在 Kong 部署中启用 [Post-Function 插件](https://developer.konghq.com/plugins/post-function/)。为客户端 CA 和源站 CA 分别创建 CA Certificate 实体。

<IngressArchitecture kind="mtls-kong" />

### 配置

将该示例加入你的声明式配置。替换两个 CA ID、凭据 UUID、证书 SAN 和 CA PEM。完整的配置中要包含 CA 实体和监听器证书。

```yaml
_format_version: "3.0"
consumers:
  - username: billing-worker
    custom_id: billing-worker
    mtls_auth_credentials:
      - id: 37f2b624-5772-4b9a-9499-96a67b804d25
        subject_name: billing-worker.example.internal
        ca_certificate: |
          -----BEGIN CERTIFICATE-----
          REPLACE_WITH_ISSUING_CA_PEM
          -----END CERTIFICATE-----
services:
  - name: litellm
    url: https://litellm.internal:4000
    tls_verify: true
    ca_certificates:
      - ORIGIN_CA_CERTIFICATE_ID
    read_timeout: 300000
    retries: 0
    routes:
      - name: litellm-api
        hosts: [llm-api.example.com]
        snis: [llm-api.example.com]
        protocols: [https]
        paths: [/v1/]
        strip_path: false
        response_buffering: false
    plugins:
      - name: mtls-auth
        config:
          ca_certificates:
            - CLIENT_CA_CERTIFICATE_ID
          skip_consumer_lookup: false
          consumer_by: []
      - name: post-function
        config:
          access:
            - |
              local consumer = kong.client.get_consumer()
              if not consumer or not consumer.custom_id or consumer.custom_id == "" then
                return kong.response.exit(403, { message = "Missing workload identity" })
              end
              kong.service.request.set_header("X-MTLS-Client-ID", consumer.custom_id)
              kong.service.request.clear_header("X-LiteLLM-Customer-ID")
              kong.service.request.clear_header("X-LiteLLM-End-User-ID")
```

### 身份转发

`consumer_by: []` 会禁用自动 Consumer 匹配。显式凭据把证书 SAN 绑定到 `billing-worker` 及其签发 CA。只有证书没有 SAN 时 Kong 才使用 CN。`anonymous` 和 `default_consumer` 保持不设置。参见[手动证书映射](https://developer.konghq.com/plugins/mtls-auth/#manual-mappings-between-certificate-and-consumer-objects)。

Post-Function 在 mTLS 认证之后运行，读取已认证的 [Consumer 对象](https://developer.konghq.com/gateway/pdk/reference/kong.client/#kongclientget_consumer)并[覆写上游身份请求头](https://developer.konghq.com/gateway/pdk/reference/kong.service.request/#kongservicerequestset_headerheader-of)。它不信任传入的 `X-Consumer-*` 请求头。LiteLLM 会把 `billing-worker` 记录为工作负载 ID。

该 Service 使用 HTTPS 并校验源站证书。参见 [Kong TLS 配置](https://developer.konghq.com/gateway/ssl-certificates/)。源站只允许 Kong 访问。保留 `Authorization`，并把插件应用到指向该 Service 的每条路由。使用流式响应前，请检查是否有插件开启了响应缓冲。
