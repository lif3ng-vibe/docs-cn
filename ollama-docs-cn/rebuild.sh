#!/bin/bash
# rebuild.sh —— ollama-docs-cn 产物全链重建（唯一构建入口，CI 与本地同一份）
# 产物先落 dist-tmp/（Windows 下 dist 常被 shell cwd/进程锁死），完成后换名 dist。
#
# 关键背景：mintlify export 的云渲染偶发「坏轮」——页面路由上下文被渲染成
# data-current-path="/"（flight 全部失效），水合时客户端按 current-path 匹配
# 全部失败 → 页面渲染 404 插画 / 布局塌陷 / 软导航弹根。所以 export 后必须
# 健康校验（抽检 data-current-path），不健康自动重试。
#
# 资产缓存教训（2026-12-13 根因，实测定位）：_mintlify-assets/ 下严禁缓存
# fonts.googleapis.com 的 CSS 副本——fonts.family=system-ui 在 Google Fonts 是 404，
# 返回的错误页曾被当 CSS 缓存随项目入库；Mintlify 渲染器（12 月起）的字体打包器
# 会扫描项目内字体资产并误打包该副本，flight 被打坏 → 水合塌陷（mainW 185），
# 且逐字节确定性复现、跨 CLI 版本（4.2.994/4.3.167）、跨环境（本地/CI）。
# 该缓存已删除；cloudfront 图标 SVG 副本实测无害保留。
set -e
set -o pipefail
cd "$(dirname "$0")"

OUT=dist-tmp
BASE=/docs-cn/ollama
# 毒源哨兵:system-ui 字体 404 错误页被当 CSS 缓存入库,渲染器扫描 _mintlify-assets
# 时误打包 → 客户端永不启动(整站静态壳)+ flight 损坏(布局塌陷)。2026-12-16 定位,
# 一份文件两层病灶;此处必须保持为空,若再现立即中止
if [ -e _mintlify-assets/fonts.googleapis.com ]; then
  echo "FATAL: _mintlify-assets/fonts.googleapis.com 毒源复现,先删除再构建(git rm)"
  exit 1
fi
echo "== 0/4 预处理：把入库产物 dist/ 暂移走（mintlify export 会把工作树里的 dist/ 自嵌套打进"
echo "   export.zip：页数翻倍、路由树被干扰，integrations/index 丢失实录 2026-12-13）。"
echo "   dist/ 是入库部署产物（deploy-pages.yml 纯拷贝上线），只移走不删除——构建成功后由新产物"
echo "   顶替并清理备份；若构建失败，旧产物保留在备份名下，mv 回 dist 即可复原。"
DIST_PREV=""
BK="$(mktemp -d)"
if [ -d dist ]; then
  # 备份必须落在项目目录之外：mintlify export 会把项目根下未忽略的目录整个扫进导出
  # （dist.prev-* 嵌入产物实录 2026-12-13：根页被烘到 50MB、155 页 = 83 真品 + 72 嵌套）
  DIST_PREV="$BK/dist.prev-$$"
  mv dist "$DIST_PREV"
  echo "   dist/ -> $DIST_PREV（项目目录外）"
fi
# 通用自嵌套清扫：根目录下任何含 index.html 的目录都是构建产物/实验残留（bundle-test
# 嵌入实录 2026-12-16：166 页、根页 63MB），export 会整体吸入——一并移入备份
for d in */; do
  d="${d%/}"
  [ "$d" = "$OUT" ] && continue
  if [ -f "$d/index.html" ]; then
    mv "$d" "$BK/selfnest-$d" && echo "   自嵌套源 $d/ -> 备份"
  fi
done
trap '[ -n "$DIST_PREV" ] && [ ! -d dist ] && echo "提示：构建未完成，旧产物备份在 $DIST_PREV（复原：mv 回 ollama-docs-cn/dist）"' EXIT
echo "== 1/4 export + 完整性校验（云渲染偶发坏轮；判据=页数+关键页文件存在，水合健康由浏览器冒烟验证）"
for attempt in 1 2 3; do
  rm -rf "$OUT" 2>/dev/null || true
  mkdir -p "$OUT"
  # 云渲染逐页拉取在国内网络偶发 fetch failed(实测 2026-12-16,同内容时好时坏),
  # export 非零退出按本轮失败处理,进入下一轮重试
  if ! npx mintlify export --disable-openapi 2>&1 | tail -1; then
    echo "  ⚠ export 第 $attempt/3 轮失败(渲染服务网络抖动),重试"
    sleep 5
    continue
  fi
  (cd "$OUT" && unzip -qo ../export.zip -x "export.zip" "Start Docs.bat" "Start Docs.command" "serve.js")
  # 导出包会混入项目内非内容文件（如上轮残留），解包后剔除，保证页数统计只数新产物
  rm -rf "$OUT/dist" "$OUT"/dist.prev-* "$OUT/node_modules" "$OUT/rebuild.sh" "$OUT/scripts" "$OUT/theme-src" "$OUT/_mintlify-assets" "$OUT/docs.json" "$OUT/README.md" "$OUT/GLOSSARY.md" "$OUT/api.md" "$OUT/package.json" "$OUT/package-lock.json" "$OUT/.translation-state" "$OUT/tools" "$OUT/.gitignore" "$OUT/development.md" "$OUT/examples.md" "$OUT/template.mdx" 2>/dev/null || true
  # 云渲染偶发把 index 命名的页面嵌套导出为 <dir>/index/index.html（integrations/index 实录）。
  # 归一化：目标位已有 index.html 则删冗余副本，否则上移一层；空壳目录清理
  find "$OUT" -path '*/index/index.html' | while read -r f; do
    d=$(dirname "$(dirname "$f")")
    if [ -f "$d/index.html" ]; then rm -f "$f"; else mv "$f" "$d/index.html"; fi
  done
  find "$OUT" -type d -name index -empty -delete 2>/dev/null || true
  rm -f export.zip
  pages=$(find "$OUT" -name index.html | wc -l)
  ok=0
  for f in quickstart/index.html cli/index.html api/introduction/index.html integrations/index.html; do
    [ -f "$OUT/$f" ] && ok=$((ok+1))
  done
  # 根页尺寸哨兵：自嵌套污染轮会把页面烘到数十 MB（正常 <2MB），>5MB 判污染轮重试
  rootsize=$(wc -c < "$OUT/index.html" 2>/dev/null || echo 99999999)
  if [ "$pages" -ge 72 ] && [ "$ok" -ge 4 ] && [ "$rootsize" -lt 5242880 ]; then
    echo "  export 完整（$pages 页，关键页 $ok/4，根页 $rootsize 字节）"
    break
  fi
  echo "  ⚠ export 不完整或污染（$pages 页 / 关键页 $ok/4 / 根页 $rootsize 字节），重试 $attempt/2"
  [ "$attempt" = 3 ] && { echo "连续 3 轮不完整，保留最后产物供检查，退出"; exit 1; }
done

echo "== 2/4 inject-theme（theme.css/搜索弹层/图标资产/lang=zh-CN/sitemap/llms.txt）"
# Windows 实测：AV/索引服务对新写文件偶发瞬态共享冲突（errno -4094 UNKNOWN），
# 脚本各步幂等（已处理页空转），失败重试即可穿越；连续失败再放弃
inject_ok=0
for a in 1 2 3 4 5; do
  if node scripts/inject-theme.mjs "$OUT" | tail -1; then inject_ok=1; break; fi
  echo "  ⚠ inject 第 $a/5 次失败（Windows 瞬态文件锁），重试"
  sleep 2
done
[ "$inject_ok" = 1 ] || { echo "inject 连续 5 次失败，退出"; exit 1; }

echo "== 3/4 pagefind（html 已是 zh-CN，自动 zh 索引；force-language 保险）"
npx pagefind --site "$OUT" --force-language zh 2>&1 | grep -E 'Discovered|Indexed [0-9]+ pages'

echo "== 4/5 prefix-dist（HTML 属性 + flight 修补 + basePath 全链 + 交互 shim）"
prefix_ok=0
for a in 1 2 3 4 5; do
  if node scripts/prefix-dist.mjs "$OUT" | tail -1; then prefix_ok=1; break; fi
  echo "  ⚠ prefix 第 $a/5 次失败（Windows 瞬态文件锁），重试"
  sleep 2
done
[ "$prefix_ok" = 1 ] || { echo "prefix 连续 5 次失败，退出"; exit 1; }

echo "== 5/5 extract-flight（各页 RSC payload 落 .rsc，软导航 SPA 数据源）"
# 12 月渲染器导出不再生成 Next 经典 .txt RSC 文件，flight 只内嵌在 HTML；客户端软导航
# fetch "<path>?_rsc="（期望 text/x-component）拿不到流就回退整页跳转（MPA）。
# 提取成 .rsc 后由 prefix-dist 注入的 fetch shim 改道消费——子路径交互判据（timeOrigin
# 不变）依赖本步与 shim 成对存在，缺一即退化为 MPA（2026-12-16 D 方案）。
flight_ok=0
for a in 1 2 3; do
  if node scripts/extract-flight.mjs "$OUT" | tail -1; then flight_ok=1; break; fi
  echo "  ⚠ extract-flight 第 $a/3 次失败，重试"
  sleep 2
done
[ "$flight_ok" = 1 ] || { echo "extract-flight 连续 3 次失败，退出"; exit 1; }

rm -rf dist 2>/dev/null || true
if [ ! -d dist ] && mv "$OUT" dist 2>/dev/null; then
  [ -n "$DIST_PREV" ] && rm -rf "$DIST_PREV"
  echo "DONE: dist/ 就绪（新产物已顶替入库位，旧产物备份已清理）"
else
  echo "DONE: dist/ 被占用未换名，产物在 $OUT/（旧产物备份 ${DIST_PREV:-无} 保留）"
fi