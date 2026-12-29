
# ✨ IP 地址过滤

<EnterpriseFeature />

限制允许调用代理端点的 IP 地址。

```yaml
general_settings:
  allowed_ips: ["192.168.1.1"]
```

**预期响应**（IP 不在允许列表中时）

```bash
{
    "error": {
        "message": "Access forbidden: IP address not allowed.",
        "type": "auth_error",
        "param": "None",
        "code": 403
    }
}
```

## 同主机反向代理背后

LiteLLM 启动时使用的服务器（uvicorn 和 gunicorn）对来自 `127.0.0.1` 的连接会从 `X-Forwarded-For` 读取客户端地址，除非环境变量 `FORWARDED_ALLOW_IPS` 另有说明。同主机上的反向代理需要这一点才能传入真实的客户端地址，但这也意味着任何能从该主机发起连接的东西都可以自行选择 `allowed_ips` 所看到的地址。

当代理或某把虚拟密钥上设置了 `allowed_ips`、`FORWARDED_ALLOW_IPS` 未设置、且 `general_settings.use_x_forwarded_for` 不为 `true` 时，每个 worker 在第一次按列表检查请求时会记录一条说明这一情况的警告。如果同主机上有反向代理挡在 LiteLLM 前面，请设置 `FORWARDED_ALLOW_IPS=127.0.0.1,::1`；或者把它设为空值，表示不信任任何转发者。这两种取值也会让警告消失。

## 在管理界面中管理允许的 IP

代理管理员可以在 **Admin Settings > Security Settings > Allowed IPs** 下添加和删除地址。删除最后一个地址会从已存储的设置中移除 `allowed_ips`，此后任何 IP 地址都能访问代理，删除前的确认对话框会对这一点给出警告。手动设置的空列表 `allowed_ips: []` 则会阻断所有地址，包括管理界面和主密钥。
