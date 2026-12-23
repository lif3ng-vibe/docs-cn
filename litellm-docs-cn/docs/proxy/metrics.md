# GET 每日花费与用量指标

本页原先介绍的 `GET /daily_metrics` 端点已从代理中移除。每日花费与用量现由 `GET /user/daily/activity` 提供，它返回每日的花费、Token 数与请求数，并可按模型、模型组、提供商、端点、API 密钥与 MCP 服务器拆分。完整响应结构见[每日花费拆分 API](./cost_tracking#%E6%AF%8F%E6%97%A5%E8%8A%B1%E8%B4%B9%E6%98%8E%E7%BB%86-api) 一节，全部参数见 [API 参考](https://docs.litellm.ai/api-reference/#tag/Budget~20~26~20Spend~20Tracking/get_user_daily_activity_user_daily_activity_get)。

## 请求格式

用户、团队与组织级的 `/daily/activity/aggregated` 端点还提供[防护栏花费拆分](./cost_tracking#%E9%98%B2%E6%8A%A4%E6%A0%8F%E8%8A%B1%E8%B4%B9%E7%BB%86%E5%88%86)，包括按密钥统计的成本，以及暂无已知价格的用量单位。防护栏花费已包含在现有的花费总额中。

```shell
curl -X GET "http://0.0.0.0:4000/user/daily/activity?start_date=2025-03-20&end_date=2025-03-27" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

可选查询参数：`model`、`api_key` 与 `user_id` 用于过滤结果（非管理员调用方必须传入自己的 `user_id`），`page` 与 `page_size`（默认 50，最大 1000）用于分页，`timezone`（相对 UTC 的分钟偏移）配合 `include_current_utc_day` 控制按天分桶的对齐方式。

## 响应格式
```json
{
    "results": [
        {
            "date": "2025-03-27",
            "metrics": {
                "spend": 0.0177072,
                "prompt_tokens": 111,
                "completion_tokens": 1711,
                "total_tokens": 1822,
                "api_requests": 11,
                "successful_requests": 11,
                "failed_requests": 0
            },
            "breakdown": {
                "models": {"{{openai_small}}": {"metrics": {"spend": 1.82e-05, "...": "..."}, "metadata": {}}},
                "providers": {"openai": {"metrics": {"...": "..."}, "metadata": {}}},
                "api_keys": {"3126b6eaf1...": {"metrics": {"...": "..."}, "metadata": {"key_alias": "my-key", "team_id": null}}}
            }
        }
    ],
    "metadata": {
        "total_spend": 0.7274667,
        "total_prompt_tokens": 280990,
        "total_completion_tokens": 376674,
        "total_tokens": 657664,
        "total_api_requests": 14,
        "total_successful_requests": 14,
        "total_failed_requests": 0
    }
}
```

要查看单次请求的日志，请使用 [`GET /spend/logs`](./cost_tracking#-%E8%8A%B1%E8%B4%B9%E6%97%A5%E5%BF%97-api%E5%8D%95%E7%AC%94%E4%BA%A4%E6%98%93%E6%97%A5%E5%BF%97)。
