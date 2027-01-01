# B6 锚点映射——security.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点）。
上游 docs/security.md（219 行英文）为新增页：H1 `Security` 落进 frontmatter title「安全」，H1 不在正文重复。中文成品 40 行（说明段落按现网口径整段成行），含 3 个代码块与 1 个引语块，全部逐段完整翻译。
本页无 ## / ### 小节标题（上游全页只有 H1 + 段落 + 粗体引导句），因此无标题锚点需要登记；页内无自锚链接。
站内出链：`](/https-via-proxy/)`（2 处）、`](/marker-file/#把捕获路由到另一台服务器server)`（锚点取自 B2 marker-file.map.md）、`](/users/)`、`](/deploy/)`；清单外目标已改为上游 GitHub blob 绝对链接：`docker/compose.tls.caddy.yml`、`docker/compose.tls.cloudflared.yml`（各 2 处）与 `docs/design-per-project-authz.md`。
粗体引导句按 CJK 粗体闭合红线改写：`**HTTPS.**` → `**HTTPS**：`、`**Multi-user attribution (v0.8, optional) plus human login.**` → `**多用户归因（attribution）（v0.8，可选）与人类登录**：`（句读移出粗体）。

（无 ## / ### 小节；H1 = Security → frontmatter title「安全」）
