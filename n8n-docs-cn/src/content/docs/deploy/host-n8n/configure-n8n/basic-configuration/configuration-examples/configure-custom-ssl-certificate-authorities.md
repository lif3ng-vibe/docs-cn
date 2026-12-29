---
title: "配置自定义 SSL 证书颁发机构"
description: "定制 n8n 容器，在连接服务时支持自签名证书。"
---


定制 n8n 容器，在连接服务时支持自签名证书。

你可以向 n8n 添加自己的证书颁发机构（CA）或自签名证书。这样你可以只信任某个特定的 SSL 证书，而不是信任所有无效证书——后者存在潜在的安全风险。

:::note
**功能可用性**

从 n8n 1.42.0 开始，你可以使用自己的证书颁发机构或自签名证书。
:::

要使用该功能，你需要把证书放入一个文件夹，并将该文件夹挂载到容器内的 `/opt/custom-certificates`。映射到 `/opt/custom-certificates` 的外部路径必须对容器可写。

## Docker <a id="docker"></a>

以下示例假设你有一个名为 `pki` 的文件夹存放证书，它位于你运行命令的目录下，或与你的 docker compose 文件同目录。

### Docker CLI <a id="docker-cli"></a>

使用 CLI 时，你可以在命令行使用 `-v` 标志：

```bash
docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -v ./pki:/opt/custom-certificates \
 n8nio/n8n
```

### Docker Compose <a id="docker-compose"></a>

```yaml
name: n8n
services:
    n8n:
        volumes:
            - ./pki:/opt/custom-certificates
        container_name: n8n
        ports:
            - 5678:5678
        image: n8nio/n8n
```

你还应为导入的证书赋予正确的权限。可以在容器运行后执行（假设容器名为 n8n）：

```bash
docker exec --user 0 n8n chown -R 1000:1000 /opt/custom-certificates
```

## 自定义信任存储的证书要求 <a id="certificate-requirements-for-custom-trust-store"></a>

支持的证书类型：

* 根 CA 证书：来自证书颁发机构、用于签署其他证书的证书。信任这类证书即可接受该 CA 签署的所有证书。
* 自签名证书：由服务器自行创建并签署的证书。信任这类证书只接受与该特定服务器的连接。

必须使用 PEM 格式：

* 带 BEGIN/END 标记的文本格式
* 支持的文件扩展名：`.pem`、`.crt`、`.cer`
* 包含公钥证书（无需私钥）

例如：

```
-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKoK/heBjcOuMA0GCSqGSIb3DQEBBQUAMEUxCzAJBgNV
[base64 encoded data]
-----END CERTIFICATE-----
```

系统不接受：

* DER/二进制格式文件
* PKCS#7（.p7b）文件
* PKCS#12（.pfx、.p12）文件
* 私钥文件
* 使用前请将这些格式转换为 PEM。

## 相关资源

* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
