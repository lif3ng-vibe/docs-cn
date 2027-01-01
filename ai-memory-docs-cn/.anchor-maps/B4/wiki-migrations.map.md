# B4 锚点映射：wiki-migrations（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（由 /tmp/genmap.cjs 按标题顺序自动配对生成；slug = github-slugger 实测）。

## When to write a wiki migration | ## 何时写 wiki 迁移 | 何时写-wiki-迁移
## How to write a wiki migration | ## 怎么写 wiki 迁移 | 怎么写-wiki-迁移
### 1. Create the migration file | ### 1. 创建迁移文件 | 1-创建迁移文件
### 2. Implement the WikiMigration trait | ### 2. 实现 WikiMigration trait | 2-实现-wikimigration-trait
### 3. Register it | ### 3. 注册它 | 3-注册它
### 4. Add a unit test | ### 4. 加单元测试 | 4-加单元测试
## How NOT to write a migration | ## 不该怎么写迁移 | 不该怎么写迁移
### No destructive deletes without a graveyard step | ### 没有坟场步骤就不许破坏性删除 | 没有坟场步骤就不许破坏性删除
### No LLM calls | ### 不许调 LLM | 不许调-llm
### No direct SQL outside the writer actor | ### 不许在写入器 actor 之外直连 SQL | 不许在写入器-actor-之外直连-sql
## Tracking | ## 跟踪 | 跟踪
