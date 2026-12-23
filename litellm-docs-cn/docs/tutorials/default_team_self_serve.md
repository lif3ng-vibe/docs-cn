import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 引导用户开始 AI 探索

v1.73.0 引入了把新用户分配到 Default Team（默认团队）的能力。用户登录后即可创建 10 美元的密钥用于 AI 探索，这让在公司内推动 LLM 试验变得容易得多。


### 1. 创建团队

创建一个名为 `internal exploration` 的团队，包含：
- `models`：访问特定模型（例如 `{{openai_large}}`、`{{anthropic}}`）
- `max budget`：团队最大预算可确保整个团队的花费不超过某个金额。
- `reset budget`：设置为每月。LiteLLM 会在每个月初重置预算。
- `team member max budget`：团队成员最大预算可确保单个成员的花费不超过某个金额。

<Image img={require('../../img/create_default_team.png')}  style={{ width: '600px', height: 'auto' }} />

### 2. 更新团队成员权限

点击刚创建的团队，并在 `Member Permissions` 下更新团队成员权限。

这将允许所有团队成员创建密钥。

<Image img={require('../../img/team_member_permissions.png')}  style={{ width: '600px', height: 'auto' }} />


### 3. 把团队设为默认团队

进入 `Internal Users` -> `Default User Settings`，把默认团队设为你刚创建的团队。

同时把默认模型设为 `no-default-models`。这意味着用户只能在团队内创建密钥。

<Image img={require('../../img/default_user_settings_with_default_team.png')}  style={{ width: '1000px', height: 'auto' }} />

### 4. 测试一下！

我们来创建一个新用户并测试。

#### a. 创建新用户

创建一个邮箱为 `test_default_team_user@xyz.com` 的新用户。

<Image img={require('../../img/create_user.png')}  style={{ width: '600px', height: 'auto' }} />

点击 `Create User` 后会得到一个邀请链接，请保存以备后用。

#### b. 确认用户已加入团队

点击刚创建的用户，确认其已加入团队。

可以看到该用户已加入团队，且没有默认模型。

<Image img={require('../../img/user_info_with_default_team.png')}  style={{ width: '1000px', height: 'auto' }} />

#### c. 以该用户身份登录

现在使用 4a 中的邀请链接以该用户身份登录。

<Image img={require('../../img/new_user_login.png')}  style={{ width: '600px', height: 'auto' }} />

#### d. 确认不指定团队时无法创建密钥

你应该会看到一条提示，要求选择团队。

<Image img={require('../../img/create_key_no_team.png')}  style={{ width: '1000px', height: 'auto' }} />

#### e. 确认指定团队后可以创建密钥

<Image img={require('../../img/create_key_with_default_team.png')}  style={{ width: '1000px', height: 'auto' }} />

成功！

现在你应该能看到创建好的密钥

<Image img={require('../../img/create_key_with_default_team_success.png')}  style={{ width: '600px', height: 'auto' }} />
