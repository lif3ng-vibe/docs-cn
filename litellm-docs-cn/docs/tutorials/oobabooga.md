# Oobabooga Text Web API 教程

### 安装并导入 LiteLLM
```bash
uv add litellm
```

```python
from litellm import completion 
import os
```

### 调用你的 oobabooga 模型
记得设置 api_base
```python
response = completion(
  model="oobabooga/WizardCoder-Python-7B-V1.0-GPTQ",
  messages=[{ "content": "can you write a binary tree traversal preorder","role": "user"}], 
  api_base="http://localhost:5000",
  max_tokens=4000
)
```

### 查看响应
```python 
print(response)
```

本教程由 [Shuai Shao](https://www.linkedin.com/in/shuai-sh/) 贡献。
