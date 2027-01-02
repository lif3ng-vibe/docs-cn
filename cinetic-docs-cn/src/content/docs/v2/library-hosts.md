---
title: "素材库：宿主界面"
---

# 素材库：宿主界面

**用途**： 另一家的产品以它的真实界面呈现，或产品自己的设计画布。优先取用 `GitHubPullRequest`（代码被评审并合并）、`VSCodeWindow`（代码被写出）、`GitHubIssueColumn`（工作被跟踪）与 `CanvasChrome` 配 `DotCanvas`（产品自己的画布）。不在本册：产品自己的界面（[ui](/v2/library-ui)）、以标识带出的集成（`HubPill`、`ChipRoll`、`GhostFill` 在 [ui](/v2/library-ui)）、任何形式的仿造界面。它在其他类别里没有近邻。

对影片最常出现的第三方界面的忠实重建，以及产品自己画布的设计画布应用外壳。影片展示另一家的产品只有两种方式：只用它的真实标识（`<Brand>`），或对它的真实界面做一次忠实的细致重建、装进影片的内容。这些素材是第二种方式，一次搭好，让影片绝不再手搓粗糙的假界面。像其他东西一样从工具包导入（`import { GitHubPullRequest, VSCodeWindow } from '../../kit';`）。`library-hosts` 样片带会带着名字播放每一件。

## 一览

<!-- library:pieces (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 用途 | 时长 | 外观 | 何时用它 |
|---|---|---|---|---|
| [GitHubIssueColumn](#githubissuecolumn-githubissuecard#githubissuecolumn-githubissuecard) | build | 30 f | GitHub Projects 的状态列：卡片升起进入，可以取走一张，下面的卡片合拢空缺 | 工作在 GitHub 上被跟踪：issue 到来，一张被拾起 |
| [GitHubIssueCard](#githubissuecolumn-githubissuecard#githubissuecolumn-githubissuecard) | build | 6 f | 一张 GitHub Projects 卡片（状态图形、仓库与编号、标题、标签、指派人），可以抬起并骑上指针 | 一张被带出所在列的卡片 |
| [GitHubPullRequest](#githubpullrequest#githubpullrequest) | build | 120 f | GitHub 画出的 pull request Conversation 页：检查逐个跑完，merge 按钮把它染紫 | 代码被评审、检查并合并 |
| [VSCodeWindow](#vscodewindow-vscodenotice#vscodewindow-vscodenotice) | build | 60 f | 今天的 VS Code 窗口，Dark Modern 或 Light Modern，代码逐行写出并高亮 | 代码在编辑器里被写出或被阅读 |
| [VSCodeNotice](#vscodewindow-vscodenotice#vscodewindow-vscodenotice) | enter | 10 f | VS Code 的通知浮窗，装产品的消息，带来源与按钮 | 产品在编辑器里说话 |
| [CanvasChrome](#canvaschrome-dotcanvas#canvaschrome-dotcanvas) | idle | 60 f | 设计画布应用的固定浮动外壳（文件胶囊、成员、工具栏、缩放），盖在移动的画布上 | 产品自己的画布：设计工具、白板、编辑器 |
| [DotCanvas](#canvaschrome-dotcanvas#canvaschrome-dotcanvas) | idle | 60 f | 设计画布的点阵网格，随镜头在外壳下方移动 | 设计画布场景的底面 |

<!-- /library:pieces -->

## 它们怎么搭建

- **宿主的外壳仍是宿主的**。布局、间距、颜色、图标与措辞都跟真实产品当前的界面走（GitHub 的 Primer 浅色配色，VS Code 的 Dark Modern 与 Light Modern 主题及其语法配色和彩色括号对）。内容经 props 改，外壳不改。GitHub 与 VS Code 用系统字体（Segoe UI、San Francisco）画 UI：以 `HOST_FONT`（Inter）顶替，代码用 `HOST_MONO`（Geist Mono）。
- **宿主的像素，放大来画**。每块界面按真实产品自己的像素尺寸排布（GitHub 的 14 px 正文，VS Code 的 13 px UI 与 14 px 编辑器字体），再按 `scale` 倍画出（默认 2：960 px 宽的页面占满 1920 px），比例保持真实。scale 2 下正文字号在屏幕上是 28 px：对重要的部分把镜头推近 1.1-1.4x，让观众读到的字达到 30 px 以上（[cards-ui.md](/v2/motion-cards-ui#house-rules)）。
- **影片的内容就是产品的**。仓库、标题、人物、标签、文件、代码行、检查：听着真实、具体，每行都不同。产品自己的标识可以放在宿主允许的位置（VS Code 里的一个扩展、检查行里的一个 bot 或应用、卡片上的一件附件），绝不伪装成宿主的功能。
- **标识**：每件素材用 `<Brand>`（`github`、`vscode`）画出宿主的真实标识；影片用到该素材时 `sfx.mjs credits` 会把它们列出。
- 一切逐帧确定；时间用影片帧（传 `T` 值）。

## GitHub

### GitHubIssueColumn, GitHubIssueCard
GitHub Projects 看板的一个状态列：状态圆圈、名称及其计数、卡片（状态图形、`repo #number`、标题、标签按 GitHub 的方式从 hex 着色、指派人），脚部一行 "Add item"。`times` 让每张卡片进入（7 f 内升起 8 px；下面的卡片下滑让位）；`gone` 在某一帧取走一张卡（它正被拖走：自己用 `GitHubIssueCard` 骑在 `Pointer` 上画出来），下面的卡片在 12 f 内合拢空缺，计数跟着变。
```tsx
<GitHubIssueColumn name="To do" items={issues} times={[4, 10, 15, 19]} gone={{ index: 0, at: T.grab }} w={340} h={480} />
<GitHubIssueCard issue={issues[0]} w={322} lift={at(f, T.grab, 6, ease.out)} />
```
- Props：`name`、`items`（`{ repo, number, title, labels: [{ name, color }], state: 'open' | 'closed' | 'pr' | 'draft' | 'merged', assignees: [{ login, color }], thumb }`）、`color`（状态圆圈）、`count`、`times`、`gone`、`w`、`h`（GitHub px）、`scale`。`gitHubColumnCardBox(items, i, w, scale)` 给出第 i 张卡的方框，供指针或被带走的卡用；`gitHubIssueCardHeight(issue)` 给出它的高度。
- 注意事项：标题在卡片宽度内只占一行（不换行）；`thumb` 是产品自己的附件，不属于 GitHub 的卡片，只在剧情真的附了东西时才用。

### GitHubPullRequest
GitHub 画出的 pull request Conversation 页：页头（菜单、标识、`owner / repo`、搜索、仓库标签页，Pull requests 一项带下划线）、标题及其编号与 Edit、Code 按钮、Open 徽章与 "wants to merge n commits into main from branch"、PR 标签页带计数与 diff stat、开楼评论、一条带 Verified 与其 sha 的提交、merge 框（Changes reviewed、检查逐个跑完、No conflicts、带分叉箭头的绿色 Merge pull request 按钮）以及侧栏。在 `mergeAt` 上徽章、merge 框及框内徽章转紫："Pull request successfully merged and closed"。
```tsx
const pr = { owner: 'ledger', repo: 'web', number: 482, title: 'Add PlanPicker with a yearly toggle', author: { login: 'maya-okafor', color: '#7B5CC4' },
  branch: 'plan-picker', body: ['Builds the plan picker from the design file.', 'Closes #481'], commit: { message: 'Add PlanPicker', sha: '4e1c9a2' },
  checks: [{ name: 'ci / typecheck', time: '14s' }, { name: 'ci / test', time: '38s' }], checksAt: [T.c1, T.c2], mergeAt: T.merge };
const g = gitHubPRGeometry(pr);           // g.merge = the Merge button's centre, g.checks[i], g.height
<GitHubPullRequest {...pr} />
<Pointer keys={[{ f: T.c2, x: g.merge.x + 500, y: g.merge.y + 260 }, { f: T.merge - 4, x: g.merge.x, y: g.merge.y }]} clicks={[T.merge - 3]} />
```
- Props：`owner`、`repo`、`number`、`title`、`author`（`{ login, color, avatar }`）、`branch`、`base`（main）、`commits`、`body`（每行一个字符串）、`commit`、`checks`、`checksAt`、`mergeAt`、`pressAt`（默认在 `mergeAt` 前 3 f）、`counts`、`diff`、`sidebar`、`repoCounts`、`header`、`w`（GitHub px，960）、`scale`（2）、`start`。
- 数字：scale 2 下页面约 1300 px 高：检查跑完的同时让镜头下移到 merge 框（或用 `header={false}` 裁掉页头）；按压让按钮下沉 4 %，3 f。
- 注意事项：正文每行都装进评论的宽度；标题装进两个按钮旁边。

## VS Code

### VSCodeWindow, VSCodeNotice
今天的 VS Code 窗口：标题栏（标识、菜单、窄窗口里折叠成 "..."、带工作区名字的命令中心、布局控件、窗口按钮），活动栏（Explorer、Search、Source Control、Run and Debug、Extensions、账户与齿轮），带文件树的资源管理器，标签页（活动项顶部有强调线，未保存带圆点），面包屑，编辑器（行号、活动行、默认主题的语法配色与彩色括号对、选区条带）以及状态栏（远程按钮、分支、问题数、Ln 与 Col、语言）。`theme="dark"` 是 Dark Modern，VS Code 的默认主题；`theme="light"` 是 Light Modern。`revealAt` 逐行写出代码；`highlights` 长出选区条带；`extension` 在活动栏点亮产品自己的标识并把它的名字放进状态栏；`VSCodeNotice` 是 VS Code 装产品消息的通知。
```tsx
<VSCodeWindow theme="dark" workspace="ledger-web" files={tree} tabs={[{ name: 'PlanPicker.tsx', active: true, modified: true }]}
  breadcrumb={['src', 'components', 'PlanPicker.tsx']} code={lines} revealAt={T.write} perLine={2}
  highlights={[{ line: 2, at: T.hl }]} activeLine={9} extension={{ mark: <Mark size={20} />, label: 'Ledger UI' }}>
  <VSCodeNotice message="PlanPicker.tsx uses 4 components" source="Ledger UI" buttons={['Open pull request', 'Review']} at={T.toast} />
</VSCodeWindow>
```
- Props：`theme`、`workspace`、`tabs`（`{ name, active, modified }`）、`breadcrumb`、`code`（每行一个字符串）、`lineStart`、`revealAt`、`perLine`、`highlights`（`{ line, at, color }`）、`activeLine`、`files`（`{ name, depth, folder, open, active, modified }`；省略即无资源管理器）、`status`（`{ branch, problems, right }`）、`extension`、`w`、`h`（VS Code px，960 x 540）、`scale`（2）、`codeSize`（14）、`children`（编辑器之上）。`vsCodeGeometry(props)` 给出代码区与某行中心，供镜头或指针用；`vsTokens` 与 `VS_THEMES` 在别处给代码着色；`VSFileIcon` 画出文件的图标。`VSCodeNotice`：`theme`、`message`、`source`、`buttons`、`at`、`pressAt`、`mark`、`w`。
- 注意事项：写产品自己会写的代码，15-25 行；镜头推近到重要的几行（scale 2 下代码在屏幕上是 28 px）。超出编辑器的行会像 VS Code 里一样被裁掉：要读的行保持短。

## 设计画布

### CanvasChrome, DotCanvas
设计画布应用的固定外壳（产品自己的画布：设计工具、白板、编辑器）盖在移动的画布上，以浮动面板画成当下设计工具的样子：文件胶囊（产品的标识与名字、路径、文件），右上角成员与一个动作（Synced、Share），左侧工具竖栏或底部居中的工具条（`toolbar="bottom"`），右下角缩放。`DotCanvas` 是画布的点阵网格。传入产品的颜色（`colours`）与它的标识，用镜头让画布在外壳下方移动；外壳不动。
```tsx
<DotCanvas w={4000} h={3000} style={{ left: -2000, top: -1500 }} />
<CanvasChrome mark={<Mark size={30} />} product="Ledger" path={['web']} file="pricing.fig" people={[{ initials: 'MO', color: '#5B6B8C' }]}
  action={{ label: 'Synced', icon: <Brand name="vscode" size={22} /> }} activeTool={1} zoom={z} />
```
- Props：`mark`、`product`、`path`、`file`、`people`、`action`（`{ label, icon, dark }`）、`tools`（Lucide 名称）、`activeTool`、`toolbar`、`zoom`、`colours`（`{ ground, surface, ink, muted, line, accent, accentPale, font }`）、`size`（文字 px，25）、`w`、`h`。
- 注意事项：这是产品自己的外壳，它的颜色就是影片的颜色；要展示 Figma 本尊，就亮出真实标识，或照当前截图重建 Figma 自己的界面。

## 样片带里

每一件素材的帧段都在样片带里（`--film library-hosts`），以及只看那一件的命令：它的帧合在一张静帧里（在影片项目里运行；要看动起来的版本用 `render --film library-hosts --range a-b`）。

<!-- library:reel (written by scripts/library-docs.mjs from src/kit/library/catalog/; edit the catalogue, not this table) -->

| 素材 | 样片带 | 帧段 | 只看这一件的帧条 |
|---|---|---|---|
| GitHubIssueColumn | `library-hosts` | 0-129 | `node scripts/frames.mjs library --strip GitHubIssueColumn` |
| GitHubIssueCard（在 GitHubIssueColumn 里） | `library-hosts` | 50-90 | `node scripts/frames.mjs library --strip GitHubIssueCard` |
| GitHubPullRequest | `library-hosts` | 130-289 | `node scripts/frames.mjs library --strip GitHubPullRequest` |
| VSCodeWindow | `library-hosts` | 290-489 | `node scripts/frames.mjs library --strip VSCodeWindow` |
| VSCodeNotice（在 VSCodeWindow 里） | `library-hosts` | 375-429 | `node scripts/frames.mjs library --strip VSCodeNotice` |
| CanvasChrome | `library-hosts` | 490-589 | `node scripts/frames.mjs library --strip CanvasChrome` |
| DotCanvas（在 CanvasChrome 里） | `library-hosts` | 490-589 | `node scripts/frames.mjs library --strip DotCanvas` |

<!-- /library:reel -->
