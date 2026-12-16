---
title: "Shipped with gstack PR 回执页脚"
---


当贡献者选择加入后，`/gstack-ship` 在把 ship 检查记录绑定到确切推送的提交之后，会在 PR 正文底部追加一行：

```markdown
[Shipped with gstack](https://github.com/garrytan/gstack/blob/main/docs/pr-receipt.md) (`1be3d56`: reviewed, second-model reviewed, tests run) <!-- gstack:pr-receipt-footer -->
```

结尾的 `<!-- gstack:pr-receipt-footer -->` 注释在 GitHub 上不可见；gstack 用它来查找、更新并移除自己的页脚。该行默认关闭（`pr_receipt_footer: false`）。它只从存放在 PR 折叠的 **Agent notes** 小节里的绑定 head 的 JSON 块生成，绝不是手打的。

## 每一部分证明了什么

| 组成部分 | 仅在何时显示 | 何时省略 |
|---|---|---|
| 短提交 SHA（`1be3d56`） | 合格页脚上总是显示；与被检查提交 SHA 的前 7 个字符一致。 | PR 推送的 head 不存在有效且未被封锁的记录（整个页脚省略）。 |
| `reviewed` | 记录显示该提交上至少完成了一轮评审（`review_loop.passes` 大于零），或有绑定到该 head 的平台评审。 | 没有记录评审轮次，或一轮都没跑。 |
| `second-model reviewed` | 来自不同模型家族的独立评审已完成并通过跨家族校验。 | 只有一个模型家族评审了该 PR，或第二模型被跳过或不可用。 |
| `tests run` | 该提交的确切树上有绿灯 CI 结果且零失败车道。 | 该提交没有记录绿灯 CI 结果、某条车道失败，或后续提交改了树却没有新的 CI。 |

推送的 head 上没有有效记录的 PR 什么页脚都没有。页脚是由 PR 检查记录支撑的审计摘要，不是加密签名；依赖它之前请先核对提交 SHA 与 GitHub 自己的检查运行。

## 如何核验提交 SHA

任何在 GitHub 上读 PR 的人都能核验页脚与其正在评审的代码相符：

1. 在 GitHub 上打开 PR 的 **Commits** 标签页，记下最新提交的 7 字符 SHA（或运行 `gh pr view <number> --json headRefOid --jq .headRefOid`）。
2. 确认页脚里的短 SHA（`1be3d56`）与最新提交 SHA 的前缀一致。如果检查运行之后又推了新提交，SHA 就不会一致。
3. 展开页脚正上方的 **Agent notes**，检查 `gstack-ship-receipt` JSON 块：
   - `head` 是页脚短 SHA 所来自的完整 40 字符提交 SHA。
   - `review_loop.passes` 显示完成了多少轮评审。
   - 列出 `second-model reviewed` 时，`outside_voice` 显示独立模型的 `status`、`model`、`family` 与 `native_family`。
   - 列出 `tests run` 时，`ci` 或 `ci_carried`（对照 `head_tree` 匹配）显示记录下的绿灯 CI 运行。
4. 装有 gstack 时，你可以从命令行以只读方式核验记录，并把它的 `head` 与 PR 最新提交对比：

```bash
gstack-ship-receipt read --pr <number> --repo <owner/repo> --check-prose
gh pr view <number> --repo <owner/repo> --json headRefOid --jq .headRefOid
```

`gstack-ship-receipt read` 解析并校验记录而不改动 PR，只在记录有效且其引用的计数相符时才以 `0` 退出。

## 页脚何时更新或消失

- **保留已评审 diff 的后续提交**：当后续提交只是合并基分支、改测试或更新发布元数据，且 `gstack-ship-receipt carry` 把记录重新绑定到新提交时，gstack 会用新的短 SHA 重写页脚。如果树变了而 CI 尚未在新树上通过，`tests run` 会自动去掉。
- **作废、放弃、停止或被封锁的运行**：如果 ship 运行被作废（`gstack-ship-receipt stub --void`）、放弃（`gstack-ship-receipt abandoned`）、在评审上限处停止（`gstack-ship-receipt stop`）、因基分支检查失败而暂停，或被失败的审计封锁，gstack 会从 PR 正文移除任何既有页脚，而不留下过期的声明。
- **公共安全过滤器**：写页脚之前，gstack 会把源记录与渲染出的行都过一遍泄漏过滤器（`publicReceiptLeaks`）与纯文本检查。一旦出现主目录路径、内部线程或消息标识符、tracker 代码或内部行话，就不会写公开页脚。

## 如何选择加入

页脚是可选加入的，默认 `false`。在你的 gstack 配置里启用它：

```bash
gstack-config set pr_receipt_footer true
```

查看当前值：

```bash
gstack-config get pr_receipt_footer
```

随时可以再关掉：

```bash
gstack-config set pr_receipt_footer false
```

## 公开计数

gstack 每周公布一次携带页脚且通过完整检查记录校验的已合并公开 GitHub PR 计数。计数器只读公开的 GitHub REST API，没有任何私有遥测，所以任何人都能在本地复现公布的数字。

### 什么被计入、什么被排除

光有页脚原文永远不够计入。在正文里提到这个 HTML 标记、在代码围栏里出现它，或粘贴没有记录支撑的页脚，都会在 PR 进入总数之前被排除。GitHub Search 返回的每个候选 PR 都必须对照其实时 PR 数据通过以下全部检查。

1. PR 已合并（传 `--state all` 时也可是开启状态）；关闭且未合并的 PR 一律排除。
2. 正文在代码围栏之外包含规范的第 0 列 `[Shipped with gstack]` 页脚，使用规范的说明 URL。
3. 正文包含 schema 合法的 `gstack-ship-receipt` JSON 块，与 PR 号及 PR 实时 head 提交 SHA 相符。
4. 记录未被封锁、作废、放弃、未在评审上限处停止、未因基分支检查失败而暂停，并通过公共安全泄漏过滤器。
5. 页脚打印的声明与短提交 SHA 与底层记录证明的字段相符。

私有仓库，以及 `pr_receipt_footer` 保持默认（`false`）的公开 PR，都不计入公开计数。

### 每周 shields.io endpoint 徽章

每周一 08:00 UTC，`.github/workflows/receipt-count.yml` 只用 `GITHUB_TOKEN` 运行 `bin/gstack-receipt-count --verify-self --json --badge-out ...`，并把得到的 shields.io endpoint JSON 发布到仓库的孤儿 `badges` 分支，不碰 `main`。

徽章 JSON 遵循 shields.io endpoint schema（`schemaVersion: 1`、`label`、`message`、`color`、`namedLogo`），从以下地址提供：

```text
https://raw.githubusercontent.com/garrytan/gstack/badges/receipt-count.json
```

Shields.io 在以下地址渲染该 endpoint：

```text
https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fgarrytan%2Fgstack%2Fbadges%2Freceipt-count.json
```

### 搜索漏计的保障

GitHub Search 在索引延迟或 PR 正文非常长时可能漏掉 PR。每次每周运行都传 `--verify-self`：它经仓库 Pulls API 直接读取 `garrytan/gstack` 最近合并的 PR（至多 `--self-limit`，默认 100），核验它们的记录，并检查 GitHub Search 是否返回了其中每一个确切的 PR 号。该检查在样本里存在选择加入页脚的 PR 时比较这些 PR，或在还没有选择加入的 PR 合并之前比较已核验的 `gstack-ship-receipt` PR。

在无过滤的合并计数中，若 GitHub Search 漏掉这次直接普查的 10% 以上，该工具拒绝公布一个有误导性的全球低估数。它改为把 `scope` 设为 `"repo-only"`，只把已核验的 `garrytan/gstack` 普查发布到徽章上（选择加入页脚的 PR 标为 `garrytan/gstack shipped`，回退到回执普查时标为 `garrytan/gstack receipts`，样本有界时注明检查窗口），并在 JSON 报告里附上完整对比。显式 `--repo` 过滤与非合并 `--state` 查询保持其请求的范围，同时仍报告 `self_census` 诊断。

### 在本地复现计数

从 gstack 检出里自己跑公开计数：

```bash
# 带自普查检查的全球已核验计数（JSON 报告，不写文件）
bin/gstack-receipt-count --verify-self --json --dry-run

# 单仓库计数，写出一个 shields.io endpoint JSON 文件
bin/gstack-receipt-count --repo garrytan/gstack --badge-out ./receipt-count.json
```

该命令对公开仓库无需凭据即可运行。设置 `GITHUB_TOKEN`（或在 `github.com` 上运行 `gh auth login`）会把 GitHub 的 API 限频从每分钟 10 次提到 30 次搜索请求、每小时 60 次提到 5,000 次 core 请求。当分页触及 Search API 上限或 GitHub 返回 `incomplete_results: true` 时，CLI 以带码错误非零退出，而不是打印一个残缺的总数。
