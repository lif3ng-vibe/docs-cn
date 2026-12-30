import Image from '@theme/IdealImage';

# 自定义 UI 品牌

{/* keep-version-note */}

<a id="custom-branding-admin-ui"></a>
<a id="customize-ui-logo"></a>

自定义管理界面（Admin UI）的 Logo 和网站图标（favicon）。

<Image img={require('../../../img/litellm_custom_ai.png')} />

## 通过 UI 操作

<a id="or-set-your-logo-directly-from-admin-ui"></a>
<a id="1-navigate-to-settings"></a>
<a id="2-open-ui-theme-settings"></a>
<a id="3-click-the-logo-url-field"></a>
<a id="4-find-your-logo-image"></a>
<a id="5-right-click-on-the-logo-image"></a>
<a id="6-copy-the-image-address"></a>
<a id="7-switch-back-to-litellm"></a>
<a id="8-paste-the-logo-url"></a>
<a id="9-save-changes"></a>

1. 打开 **Settings → UI Theme**。
2. 把一个托管图片 URL 粘贴到 **Logo URL** 中。也可以设置 **Custom Logo URL (dark mode)**。
3. 点击 **Save Changes**。Logo 会显示在仪表板侧边栏和登录页上。

<div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
  <Image img={require('../../../img/admin_settings_ui_theme.png')} />
  <Image img={require('../../../img/admin_settings_ui_theme_logo.png')} />
</div>

## 深色模式 Logo

如果素材是为深色背景设计的，请设置 **Custom Logo URL (dark mode)** 或 `UI_LOGO_PATH_DARK`。若未设置或无法加载，深色模式会复用浅色 Logo。只设置深色 Logo 时，浅色模式仍使用默认的 LiteLLM Logo。

## 通过 API 操作

### 设置自定义 Logo

```bash
curl -X PATCH 'http://localhost:4000/update/ui_theme_settings' \
  -H 'Authorization: Bearer <your-admin-key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "logo_url": "https://example.com/your-company-logo.png",
    "logo_url_dark": "https://example.com/your-company-logo-dark.png"
  }'
```

`logo_url_dark` 是可选的。省略它时，深色模式会复用 `logo_url`。

### 设置自定义 Favicon

也可以自定义浏览器标签页上的 favicon：

```bash
curl -X PATCH 'http://localhost:4000/update/ui_theme_settings' \
  -H 'Authorization: Bearer <your-admin-key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "logo_url": "https://example.com/your-company-logo.png",
    "favicon_url": "https://example.com/your-favicon.ico"
  }'
```

### 获取当前主题设置

```bash
curl -X GET 'http://localhost:4000/get/ui_theme_settings'
```

### 重置为默认 Logo

发送一个空的 `logo_url` 即可恢复默认的 LiteLLM Logo：

```bash
curl -X PATCH 'http://localhost:4000/update/ui_theme_settings' \
  -H 'Authorization: Bearer <your-admin-key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "logo_url": ""
  }'
```

## 通过 `proxy_config.yaml` 配置

也可以在代理配置文件中设置 Logo URL：

```yaml
litellm_settings:
  ui_theme_config:
    logo_url: "https://example.com/your-company-logo.png"
    logo_url_dark: "https://example.com/your-company-logo-dark.png"  # optional
    favicon_url: "https://example.com/your-favicon.ico"  # optional
```

## 环境变量 {#set-custom-logo}

把 `UI_LOGO_PATH` 设为一个托管图片 URL，或代理容器内可访问的文件。托管图片更易于配置和排查。

```bash
UI_LOGO_PATH="https://example.com/your-company-logo.png"
UI_LOGO_PATH_DARK="https://example.com/your-company-logo-dark.png"
```

如果是本地图片：

```bash
UI_LOGO_PATH="ui_images/logo.jpg"
```

也可以在代理配置中声明这些变量：

```yaml
environment_variables:
  UI_LOGO_PATH: "https://example.com/your-company-logo.png"
  UI_LOGO_PATH_DARK: "https://example.com/your-company-logo-dark.png"
```

## 自定义颜色主题 {#set-custom-color-theme}

{/* keep-version-note */} 管理界面不再支持自定义颜色主题。LiteLLM v1.92.0 及更高版本会忽略 `enterprise_colors.json`，也没有任何设置可以替代它。要为 UI 定制品牌，请按上文所述设置自定义 Logo 和 favicon。

## 支持的 Logo 格式

| 格式 | 是否支持 |
|--------|-----------|
| JPEG / JPG | 支持 |
| PNG | 支持 |
| SVG | 支持 |
| ICO（仅 favicon） | 支持 |
| HTTP/HTTPS URL | 支持 |
| 本地文件路径 | 支持 |
