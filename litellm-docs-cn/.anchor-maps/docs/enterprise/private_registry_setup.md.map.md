Private container registry setup | 私有容器镜像仓库配置 | 私有容器镜像仓库配置
Credentials | 凭证 | 凭证
Direct / Shell | 直接拉取 / Shell | 直接拉取--shell
Kubernetes / Helm | Kubernetes / Helm | kubernetes--helm
Step 1: Create a self-renewing image pull Secret | 步骤 1：创建可自动续期的镜像拉取 Secret | 步骤-1创建可自动续期的镜像拉取-secret
Step 2: Point the chart at the private registry | 步骤 2：把 chart 指向私有仓库 | 步骤-2把-chart-指向私有仓库
Step 3: Log Helm in and deploy | 步骤 3：登录 Helm 并部署 | 步骤-3登录-helm-并部署
Appendix: External Secrets YAML | 附录：External Secrets YAML | 附录external-secrets-yaml
