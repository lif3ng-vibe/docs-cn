CLI Arguments | CLI 参数 | cli-参数
Server Configuration | 服务器配置 | 服务器配置
--host | --host | --host
--port | --port | --port
--num_workers | --num_workers | --num_workers
--config | --config | --config
--log_config | --log_config | --log_config
--keepalive_timeout | --keepalive_timeout | --keepalive_timeout
--log_pipelined_requests | --log_pipelined_requests | --log_pipelined_requests
--reset_pipelined_requests | --reset_pipelined_requests | --reset_pipelined_requests
--max_request_header_size | --max_request_header_size | --max_request_header_size
--timeout_worker_healthcheck | --timeout_worker_healthcheck | --timeout_worker_healthcheck
--max_requests_before_restart | --max_requests_before_restart | --max_requests_before_restart
--max_requests_before_restart_jitter | --max_requests_before_restart_jitter | --max_requests_before_restart_jitter
Server Backend Options | 服务器后端选项 | 服务器后端选项
--run_gunicorn | --run_gunicorn | --run_gunicorn
--run_hypercorn | --run_hypercorn | --run_hypercorn
--run_granian | --run_granian | --run_granian
--skip_server_startup | --skip_server_startup | --skip_server_startup
SSL/TLS Configuration | SSL/TLS 配置 | ssltls-配置
--ssl_keyfile_path | --ssl_keyfile_path | --ssl_keyfile_path
--ssl_certfile_path | --ssl_certfile_path | --ssl_certfile_path
--ciphers | --ciphers | --ciphers
Model Configuration | 模型配置 | 模型配置
--model or -m | --model 或 -m | --model-或--m
--alias | --alias | --alias
--api_base | --api_base | --api_base
--api_version | --api_version | --api_version
--headers | --headers | --headers
--add_key | --add_key | --add_key
--save | --save | --save
Model Parameters | 模型参数 | 模型参数
--temperature | --temperature | --temperature
--max_tokens | --max_tokens | --max_tokens
--request_timeout | --request_timeout | --request_timeout
--max_budget | --max_budget | --max_budget
--drop_params | --drop_params | --drop_params
--add_function_to_prompt | --add_function_to_prompt | --add_function_to_prompt
Database Configuration | 数据库配置 | 数据库配置
--iam_token_db_auth | --iam_token_db_auth | --iam_token_db_auth
Amazon ECS setup | Amazon ECS 设置 | amazon-ecs-设置
--azure_postgresql_auth | --azure_postgresql_auth | --azure_postgresql_auth
Choosing the Azure identity | 选择 Azure 身份 | 选择-azure-身份
Setting DATABASE_USER | 设置 DATABASE_USER | 设置-database_user
Azure Kubernetes Service setup | Azure Kubernetes Service 设置 | azure-kubernetes-service-设置
Deploying with the Helm chart | 使用 Helm Chart 部署 | 使用-helm-chart-部署
--use_prisma_db_push | --use_prisma_db_push | --use_prisma_db_push
--check_migrations_against_existing_data | --check_migrations_against_existing_data | --check_migrations_against_existing_data
Debugging | 调试 | 调试
--debug | --debug | --debug
--detailed_debug | --detailed_debug | --detailed_debug
--local | --local | --local
Testing & Health Checks | 测试与健康检查 | 测试与健康检查
--test | --test | --test
--test_async | --test_async | --test_async
--num_requests | --num_requests | --num_requests
--health | --health | --health
Other Options | 其他选项 | 其他选项
--version | --version | --version
--use_queue | --use_queue | --use_queue
