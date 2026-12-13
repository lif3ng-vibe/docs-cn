#!/bin/bash
# rebuild.sh —— ollama-docs-cn 产物全链重建（唯一构建入口，CI 与本地同一份）
# 产物先落 dist-tmp/（Windows 下 dist 常被 shell cwd/进程锁死），完成后换名 dist。
#
# 关键背景：mintlify export 的云渲染偶发「坏轮」——页面路由上下文被渲染成
# data-current-path="/"（flight 全部失效），水合时客户端按 current-path 匹配
# 全部失败 → 页面渲染 404 插画 / 布局塌陷 / 软导航弹根。所以 export 后必须
# 健康校验（抽检 data-current-path），不健康自动重试。
set -e
cd "$(dirname "$0")"

OUT=dist-tmp
BASE=/docs-cn/ollama
echo "== 0/4 预处理：把入库产物 dist/ 暂移走（mintlify export 会把工作树里的 dist/ 自嵌套打进"
echo "   export.zip：页数翻倍、路由树被干扰，integrations/index 丢失实录 2026-12-13）。"
echo "   dist/ 是入库部署产物（deploy-pages.yml 纯拷贝上线），只移走不删除——构建成功后由新产物"
echo "   顶替并清理备份；若构建失败，旧产物保留在备份名下，mv 回 dist 即可复原。"
DIST_PREV=""
if [ -d dist ]; then
  DIST_PREV="dist.prev-$$"
  mv dist "$DIST_PREV"
  echo "   dist/ -> $DIST_PREV"
fi
echo "== 1/4 export + 完整性校验（云渲染偶发坏轮；判据=页数+关键页文件存在，水合健康由浏览器冒烟验证）"
for attempt in 1 2 3; do
  rm -rf "$OUT" 2>/dev/null || true
  mkdir -p "$OUT"
  npx mintlify export --disable-openapi 2>&1 | tail -1
  (cd "$OUT" && unzip -qo ../export.zip -x "export.zip" "Start Docs.bat" "Start Docs.command" "serve.js")
  # 导出包会混入项目内非内容文件（如上轮残留），解包后剔除，保证页数统计只数新产物
  rm -rf "$OUT/dist" "$OUT/node_modules" "$OUT/rebuild.sh" "$OUT/scripts" "$OUT/package.json" "$OUT/package-lock.json" "$OUT/.translation-state" 2>/dev/null || true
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
  if [ "$pages" -ge 72 ] && [ "$ok" -ge 4 ]; then
    echo "  export 完整（$pages 页，关键页 $ok/4）"
    break
  fi
  echo "  ⚠ export 不完整（$pages 页 / 关键页 $ok/4），重试 $attempt/2"
  [ "$attempt" = 3 ] && { echo "连续 3 轮不完整，保留最后产物供检查，退出"; exit 1; }
done

echo "== 2/4 inject-theme（theme.css/搜索弹层/图标资产/lang=zh-CN/sitemap/llms.txt）"
node scripts/inject-theme.mjs "$OUT" | tail -1

echo "== 3/4 pagefind（html 已是 zh-CN，自动 zh 索引；force-language 保险）"
npx pagefind --site "$OUT" --force-language zh 2>&1 | grep -E 'Discovered|Indexed [0-9]+ pages'

echo "== 4/4 prefix-dist（HTML 属性 + flight 修补 + canonical/og）"
node scripts/prefix-dist.mjs "$OUT" | tail -1

rm -rf dist 2>/dev/null || true
if [ ! -d dist ] && mv "$OUT" dist 2>/dev/null; then
  [ -n "$DIST_PREV" ] && rm -rf "$DIST_PREV"
  echo "DONE: dist/ 就绪（新产物已顶替入库位，旧产物备份已清理）"
else
  echo "DONE: dist/ 被占用未换名，产物在 $OUT/（旧产物备份 ${DIST_PREV:-无} 保留）"
fi