import SinceVersion from '@site/src/components/SinceVersion';

# Google Secret Manager

<EnterpriseFeature />

支持 [Google Secret Manager](https://cloud.google.com/security/products/secret-manager)

1. 将 Google Secret Manager 的相关信息保存到环境变量中

```shell
GOOGLE_SECRET_MANAGER_PROJECT_ID="your-project-id-on-gcp" # example: adroit-crow-413218
```

可选参数

```shell
export GOOGLE_SECRET_MANAGER_REFRESH_INTERVAL = ""            # (int) defaults to 86400
export GOOGLE_SECRET_MANAGER_ALWAYS_READ_SECRET_MANAGER = ""  # (str) set to "true" if you want to always read from google secret manager without using in memory caching. NOT RECOMMENDED in PROD
```

2. 添加到代理的 config.yaml 中
```yaml
model_list:
  - model_name: fake-openai-endpoint
    litellm_params:
      model: openai/fake
      api_base: https://exampleopenaiendpoint-production.up.railway.app/
      api_key: os.environ/OPENAI_API_KEY # this will be read from Google Secret Manager

general_settings:
  key_management_system: "google_secret_manager"
```

现在可以启动代理进行测试：
```bash
litellm --config /path/to/config.yaml
```

[快速测试代理](/docs/proxy/quick_start#使用-litellm-代理curl-请求openai-包langchain)

## 存储虚拟密钥

<SinceVersion v="1.115.0" />

要把新的 LiteLLM 虚拟密钥（virtual key）存入 Google Secret Manager，请在代理的密钥管理设置中启用 `store_virtual_keys`。同时授予代理的 Google 身份在所配置项目中创建 secret、添加版本以及删除受管 secret 的权限。

```yaml
general_settings:
  key_management_system: google_secret_manager
  key_management_settings:
    store_virtual_keys: true
```

LiteLLM 会在生成虚拟密钥时创建 secret，在轮换密钥时添加版本，在删除密钥时删除 secret。Google Secret Manager 使用扁平 ID。LiteLLM 会把不支持的字符替换为连字符，并按需裁剪前缀以满足 ID 长度上限。每一条受管的虚拟密钥 secret ID 末尾都会追加一个连字符加上原始名称 SHA-256 哈希的前 16 个十六进制字符，即使名称中只包含受支持的字符也是如此。
