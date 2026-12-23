# 创建你的第一个 LLM Playground
import Image from '@theme/IdealImage';

创建一个 Playground，**在 10 分钟内评估多个 LLM 提供商**。想在生产环境看到它的样子，可以看看我们的[网站](https://litellm.ai/)。

**它会是什么样子？**
<Image
  img={require('../../img/litellm_streamlit_playground.png')}
  alt="streamlit_playground"
  style={{ maxWidth: '75%', height: 'auto' }}
/>

**我们要怎么做**：我们将搭建<u>服务器</u>，并把它连接到我们的模板前端，最终得到一个可用的 Playground UI！

:::info

 开始之前，请确保你已按 [environment-setup](./installation) 指南完成环境配置。请注意，本教程要求你至少持有一个模型提供商（例如 OpenAI）的 API 密钥。
:::

## 1. 快速开始

先确认我们的密钥可用。在你选择的任意环境（例如 [Google Colab](https://colab.research.google.com/#create=true)）中运行这段脚本。

🚨 别忘了把占位密钥值换成你自己的密钥！

```bash
uv add litellm
```

```python
from litellm import completion

## set ENV variables
os.environ["OPENAI_API_KEY"] = "openai key" ## REPLACE THIS
os.environ["COHERE_API_KEY"] = "cohere key" ## REPLACE THIS
os.environ["AI21_API_KEY"] = "ai21 key" ## REPLACE THIS


messages = [{ "content": "Hello, how are you?","role": "user"}]

# openai call
response = completion(model="{{openai_small}}", messages=messages)

# cohere call
response = completion("command-nightly", messages)

# ai21 call
response = completion("j2-mid", messages)
```

## 2. 搭建服务器 {#2-set-up-server}

我们来搭建一个基础的 Flask 应用作为后端服务器，并为补全调用指定一个专门的路由。

**注意**：
* 🚨 别忘了把占位密钥值换成你自己的密钥！
* `completion_with_retries`：LLM API 调用在生产环境中可能失败。这个函数用 [tenacity](https://tenacity.readthedocs.io/en/latest/) 包装普通的 litellm completion() 调用，以便在失败时重试。

LiteLLM 相关代码片段：

```python 
import os
from litellm import completion_with_retries 

## set ENV variables
os.environ["OPENAI_API_KEY"] = "openai key" ## REPLACE THIS
os.environ["COHERE_API_KEY"] = "cohere key" ## REPLACE THIS
os.environ["AI21_API_KEY"] = "ai21 key" ## REPLACE THIS


@app.route('/chat/completions', methods=["POST"])
def api_completion():
    data = request.json
    data["max_tokens"] = 256 # By default let's set max_tokens to 256
    try:
        # COMPLETION CALL
        response = completion_with_retries(**data)
    except Exception as e:
        # print the error
        print(e)
    return response
```

完整代码：

```python 
import os
from flask import Flask, jsonify, request
from litellm import completion_with_retries 


## set ENV variables
os.environ["OPENAI_API_KEY"] = "openai key" ## REPLACE THIS
os.environ["COHERE_API_KEY"] = "cohere key" ## REPLACE THIS
os.environ["AI21_API_KEY"] = "ai21 key" ## REPLACE THIS

app = Flask(__name__)

# Example route
@app.route('/', methods=['GET'])
def hello():
    return jsonify(message="Hello, Flask!")

@app.route('/chat/completions', methods=["POST"])
def api_completion():
    data = request.json
    data["max_tokens"] = 256 # By default let's set max_tokens to 256
    try:
        # COMPLETION CALL
        response = completion_with_retries(**data)
    except Exception as e:
        # print the error
        print(e)

    return response

if __name__ == '__main__':
    from waitress import serve
    serve(app, host="0.0.0.0", port=4000, threads=500)
```

### 我们来测试一下
启动服务器：
```bash
python main.py
```

运行这条 curl 命令来测试：
```curl
curl -X POST localhost:4000/chat/completions \
-H 'Content-Type: application/json' \
-d '{
  "model": "{{openai_small}}",
  "messages": [{
    "content": "Hello, how are you?",
    "role": "user"
  }]
}'
```

你应该会看到如下画面

<Image img={require('../../img/test_python_server_2.png')} alt="python_code_sample_2" />

## 3. 连接我们的前端模板

### 3.1 下载模板

前端我们使用 [Streamlit](https://streamlit.io/)——这让我们能构建一个简单的 Python Web 应用。

下载我们（LiteLLM）创建好的 Playground 模板：

```zsh
git clone https://github.com/BerriAI/litellm_playground_fe_template.git
```

### 3.2 运行它

确保来自[第 2 步](#2-set-up-server)的服务器仍在 4000 端口运行

:::info

 如果你用了别的端口，没关系——只要改一下 Playground 模板 app.py 中的[这一行](https://github.com/BerriAI/litellm_playground_fe_template/blob/411bea2b6a2e0b079eb0efd834886ad783b557ef/app.py#L7)即可
:::

现在运行我们的应用：

```zsh
cd litellm_playground_fe_template && streamlit run app.py
```

如果缺少 Streamlit——直接用 uv add 安装即可（或查看它的[安装指南](https://docs.streamlit.io/library/get-started/installation#install-streamlit-on-macoslinux)）

```zsh
uv add streamlit
```

你应该会看到如下画面：
<Image img={require('../../img/litellm_streamlit_playground.png')} alt="streamlit_playground" />


## 恭喜 🚀

你已经创建了第一个 LLM Playground——可以调用 50 多个 LLM API。

后续步骤：
* [查看你现在可以添加的 LLM 提供商完整列表](https://docs.litellm.ai/docs/providers)
