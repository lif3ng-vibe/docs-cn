---
title: "配置 SSL"
description: "为你的自托管 n8n 实例配置 SSL。"
---


为你的自托管 n8n 实例配置 SSL。

在 n8n 中支持 TLS/SSL 有两种方法。

## 使用反向代理（推荐） <a id="use-a-reverse-proxy-recommended"></a>

在 n8n 实例前面使用 [Traefik](https://doc.traefik.io/traefik/) 这类反向代理或网络负载均衡器（NLB）。证书续期也应由它一并处理。

更多信息请参阅 [Security | Data encryption](https://n8n.io/legal/#security)。

### NGINX 配置示例

下面的 NGINX 配置终止 TLS 1.2 和 1.3，把 HTTP 重定向到 HTTPS，设置 HTTP 严格传输安全（HSTS）响应头，并把 WebSocket 和转发请求头传给 n8n。把 `n8n.example.com` 和证书路径换成你自己的值。

```nginx
# 把所有 HTTP 流量重定向到 HTTPS
server {
	listen 80;
	server_name n8n.example.com;
	return 301 https://n8n.example.com$request_uri;
}

server {
	listen 443 ssl;
	server_name n8n.example.com;

	ssl_certificate /etc/letsencrypt/live/n8n.example.com/fullchain.pem;
	ssl_certificate_key /etc/letsencrypt/live/n8n.example.com/privkey.pem;
	ssl_protocols TLSv1.2 TLSv1.3;

	# 告诉浏览器只使用 HTTPS。只有当 TLS 由 n8n 自己终止时，n8n 才会设置这个响应头。
	add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

	location / {
		proxy_pass http://localhost:5678;
		proxy_http_version 1.1;

		# 编辑器的 WebSocket 连接需要这两行
		proxy_set_header Upgrade $http_upgrade;
		proxy_set_header Connection "upgrade";

		# 传递初始请求的信息
		proxy_set_header Host $host;
		proxy_set_header X-Forwarded-Host $host;
		proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
		proxy_set_header X-Forwarded-Proto $scheme;
	}
}
```

不要在代理上添加 `Content-Security-Policy` 响应头。代理级策略作用于所有路由，可能破坏托管 Chat Trigger、二进制数据预览和表单页面等功能。要设置内容安全策略，请改用 `N8N_CONTENT_SECURITY_POLICY` 环境变量。参阅[安全环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/)。

### 更新 n8n 的 URL 设置

当 n8n 前面只有一层反向代理时，把 `N8N_WEBHOOK_URL` 设为你的公网 HTTPS URL（例如 `https://n8n.example.com/`），并设置 `N8N_PROXY_HOPS=1`。不更新 Webhook URL 的话，n8n 会继续显示并注册 `http` 开头的 Webhook URL，已向外部服务注册的 Webhook 也会失效。详情参阅[用反向代理配置 n8n Webhook](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)。

### 自动续期证书

证书过期会让浏览器和 Webhook 调用方无法连接，而且这种故障可能没人发现，直到有用户报告。请用 Certbot 这类工具、或 Kubernetes 上的 [cert-manager](https://cert-manager.io/docs/) 自动化续期，并监控证书到期时间。

## 直接把证书传入 n8n <a id="pass-certificates-into-n8n-directly"></a>

你也可以选择直接把证书传入 n8n。为此，把 `N8N_SSL_CERT` 和 `N8N_SSL_KEY` 环境变量指向你生成的证书和密钥文件。

你需要确保证书持续续期、保持最新。

这些变量的更多信息请参阅 [部署环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)，环境变量的设置方法请参阅 [配置](/deploy/host-n8n/configure-n8n/basic-configuration/)。

## 相关资源

* [安全](/deploy/host-n8n/configure-n8n/security/)
