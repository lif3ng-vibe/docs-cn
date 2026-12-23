# Gradio 聊天机器人 + LiteLLM 教程
一个简单的教程，演示如何把 LiteLLM 补全调用集成到支持流式的 Gradio 聊天机器人演示中

### 安装并导入依赖
```bash
uv add gradio litellm
```

```python
import gradio
import litellm
```

### 定义推理函数
记得按照托管你 LLM 的服务器的要求，设置好 `model` 和 `api_base`。
```python
def inference(message, history):
    try:
        flattened_history = [item for sublist in history for item in sublist]
        full_message = " ".join(flattened_history + [message])
        messages_litellm = [{"role": "user", "content": full_message}] # litellm message format
        partial_message = ""
        for chunk in litellm.completion(model="huggingface/meta-llama/Llama-2-7b-chat-hf",
                                        api_base="x.x.x.x:xxxx",
                                        messages=messages_litellm,
                                        max_new_tokens=512,
                                        temperature=.7,
                                        top_k=100,
                                        top_p=.9,
                                        repetition_penalty=1.18,
                                        stream=True):
            partial_message += chunk['choices'][0]['delta']['content'] # extract text from streamed litellm chunks
            yield partial_message
    except Exception as e:
        print("Exception encountered:", str(e))
        yield f"An Error occurred please 'Clear' the error and try your question again"
```

### 定义聊天界面
```python
gr.ChatInterface(
    inference,
    chatbot=gr.Chatbot(height=400),
    textbox=gr.Textbox(placeholder="Enter text here...", container=False, scale=5),
    description=f"""
    CURRENT PROMPT TEMPLATE: {model_name}.
    An incorrect prompt template will cause performance to suffer.
    Check the API specifications to ensure this format matches the target LLM.""",
    title="Simple Chatbot Test Application",
    examples=["Define 'deep learning' in once sentence."],
    retry_btn="Retry",
    undo_btn="Undo",
    clear_btn="Clear",
    theme=theme,
).queue().launch()
```
### 启动 Gradio 应用
1. 在命令行执行：`python app.py` 或 `gradio app.py`（后者支持部署的实时更新）
2. 在浏览器中打开给出的链接。
3. 尽情享受与远程 LLM 服务器的免提示词模板交互。

### 推荐扩展：
* 添加命令行参数来指定目标模型与推理端点

本教程由 [ZQ](https://x.com/ZQ_Dev) 贡献。
