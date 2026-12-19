# FORMA 0.10.0 部署与回退

## 升级到 0.10.0

保持 SQLite 表结构和旧的菜谱编号。风味偏好 cuisine 和 flavour、各餐轮换位置 rotation 随账户跨日保留。mealChoices 存放当天跨风味选餐，和旧版 menu、已记录的 meals 一起在新的一天清空。旧版记录没有新字段时默认中式全部。后端与前端必须一起更新。

发布前完成备份，将旧镜像及应用文件单独留存。核实发布树后在隔离环境运行 `node --test tests/*.test.mjs tests/browser.mjs`，候选镜像运行非浏览器测试，并用最新备份的临时副本检查 SQLite 完整性与应用启动。仅替换应用，核对 `/api/health`、变更资源及 `/?cookbook=fusion#food`。用独立访客会话确认中餐地区切换、跨风味单次选餐、刷新、七日预览。旧页面需刷新。

若新版本尚未写入数据，可重标旧镜像后切回。旧版不能识别新偏好和超过 95 的食谱编号。有新记录后必须保留新数据和兼容读取逻辑，优先前向修复，避免直接回退旧服务或用历史数据库覆盖现有数据。

## 升级到 0.9.0

保持 SQLite 表结构。新增可选字段 cardioLog 和 cardioSchedule，前后端一起发布。新版隐私说明标为 privacy-v4，仅新注册用户写入新版标记，老账户的同意版本保留。先备份数据库、原镜像和应用文件，检查候选树、运行全部测试并用最新备份副本验证数据库完整性和应用启动。只替换应用容器。核对健康接口和改动的静态文件，刷新浏览器。

在隔离账户中通过力量训练完成页追加 30 分钟跑步机，核对总时长、活动天数、改错、刷新和跨天。验证只看周计划不会写入。若切换失败且尚无新版数据，回退到之前标记的应用镜像并保留数据卷。已有新版数据时，应保留支持新字段和跨天清理的服务端并前向修复，避免用旧版覆盖记录。回退前另做现场备份，不用旧数据库覆盖现有数据。

## 升级到 0.8.0

既有数据库结构和账户设置不变。前后端共用动作编号与器械元数据，按整个镜像发布，保留原有版本的缩略图。用 `node --test tests/*.test.mjs tests/browser.mjs` 验收。使用 `node tools/render-lifts.mjs` 重建 145 张缩略图时需同步更新 CSS 和带版本名的 WebP。检查新镜像内容树与 Git 提交一致，备份数据库和原镜像。在隔离环境测试，用备份副本检查完整性、登录供应商及服务启动，再单独替换应用容器。

核对 `/api/health` 和所有变更静态资源。分别打开 `/?equipment=all#workout`、`/?compare=chest#workout`、`/?equipment=cardio#workout`、`/?exercise=erg#workout`。手机宽度下检查拖动、替换、返回与筛选。旧页面需重新载入。若切换失败且尚未写入新动作，可换回已标记的旧应用镜像，保持数据卷。已有新版动作记录时，限制写入并保留现场副本，使用认识新增动作编号的修复镜像，避免用旧服务或备份覆盖现有记录。


## 升级到 0.7.0

保留数据库结构、旧动作编号和已有记录。按一整个镜像更新前端、服务端和版本文件。新增字段包括器械 gym、组合 variant 和按日期保存的 moveSchedule，后端会验证动作、日期和训练设置。先备份数据库和旧镜像。构建候选镜像后，用隔离的内存库跑测试，在副本上检查 SQLite 完整性及应用启动。确认后仅替换应用容器，无需重建 Caddy 或备份服务。

上线核对 /api/health、/assets/lifts-v7.webp、/quick-cues.mjs、/?program=shoulders&gear=gym#workout 和 /?exercise=machinelateral#workout。用测试账户验证下次力量日、换动作和刷新后的安排。旧页面需要刷新才能获取完整新版本。

若发布健康检查失败且尚无新格式写入，重新标记原镜像并用 `docker compose up -d --no-build --no-deps --wait app` 回退。若已经有用户写入 0.7 的记录，先保留实时数据副本并限制写入，优先使用兼容新字段的修复镜像。不要用 0.6 服务写回含新字段的记录，也不要用旧备份覆盖新记录。


## 升级到 0.6.0

保留 0.5 的 SQLite 结构、长期训练重点、动作和食谱编号。无需新密钥、数据迁移、外部素材服务或新增容器。整体发布 dist 与 package.json，避免混用新旧模块。更新前保留镜像与当日备份。确认浏览器可加载 figure-data.mjs 与 player.css，测试 /?exercise=lateralraise#workout、/?program=shoulders#workout 和 /#food。回退时恢复原 0.5 完整应用镜像，保留当前数据库和数据卷。

## 升级到 0.5.0

应用和前端使用同一版动作编号。新增的 focus 和 moveIds 分别记录长期训练重点与当日动作。保留旧动作位图和前 12 个餐食编号。新增食谱时只可在 recipes.mjs 末尾追加，并更新 engine.mjs 中三套菜单与对应测试。每列为一天，食谱下标是持久化编号。旧版未记录的建议可能重排。若回退至 0.4，旧客户端无法识别新字段或新的食谱编号。回退前限制写入，先在副本验证兼容性，避免把旧备份覆盖到新记录上。

## 安装与验证

运行环境为 Node 24.x、SQLite、Docker Compose v2 与 Caddy。准备好指向主机的域名，允许 HTTPS 和证书验证所需的 80、443 端口。首次部署时执行以下命令。

```sh
node --test tests/*.test.mjs
node deploy/configure.mjs your-domain.example you@example.com
docker compose up -d --build
docker compose ps
curl --fail https://your-domain.example/api/health
```

脚本拒绝覆盖现有 `.env`。将真实配置限制在服务器，另行加密保管密钥。切勿把 `.env`、用户导出、数据库和备份提交到仓库。示例在 [环境模板](../.env.example)。本地测试可运行 `node deploy/preview.mjs`，仅监听本机 8787 端口。启动时会创建空的内存库，不读取线上数据。浏览器里的游客数据可跨预览重启保留。

- `APP_ORIGIN` 必须是公开 HTTPS 源且无末尾斜杠。`SITE_DOMAIN` 只填主机名。更换域名要同步更新页面 canonical、分享图、站点地图、隐私文案以及两家 OAuth 控制台。
- 按需为 Google、GitHub 分别配置客户端 ID 和 Secret。回调路径分别为 `/api/oauth/google/callback` 和 `/api/oauth/github/callback`。仅请求身份，已登录时可绑定，禁止自动按邮箱合并。
- `AI_BASE_URL`、`AI_API_KEY`、`AI_MODEL` 和 `AI_PROVIDER_NAME` 仅在服务器配置。默认是规则模式。启用模型前核实供应商、隐私说明、预算与每日限额。正式环境不运行带真实健康信息的冒烟测试。
- `/admin` 使用独立管理凭据，仅用 HTTPS 打开。新统计需用户主动开启，DNT 或 GPC 优先。按不同浏览器统计漏斗，移动端及桌面端可能重复，不能直接当作人数。意向按钮没有开通支付。
- `TRUST_PROXY=1` 仅适合当前容器内的私有反向代理网络。不要给应用单独映射公网端口。

## 更新既有服务器

在同一 Compose 项目目录操作，保留现有 `.env`、数据库卷、备份卷、证书卷、应用密钥及 Caddy 配置。升级前先验证磁盘空间、容器健康、当前版本和备份可读性。服务器上建议使用非公开的独立目录留存上版应用源码及镜像编号。以下示例假定工作目录是当前应用，候选目录是已经根据 Git 提交校验、测试通过的干净解包结果。先检查两版差异及有无手工定制，再按需替换。避免使用来源不明的下载包。

```sh
set -eu
candidate=/path/to/verified-candidate
stamp=$(date -u +%Y%m%d%H%M%S)
old=$(docker compose ps -q app)
test -n "$old"
test -s .env
for mod in base engine movements recipes; do test -s "$candidate/dist/$mod.mjs"; done
docker compose exec -T backup node server/backup.mjs
docker image tag "$(docker inspect -f '{{.Image}}' "$old")" "forma-previous:$stamp"
mkdir -p "../forma-previous-$stamp"
cp -a dist server package.json Dockerfile "../forma-previous-$stamp/"
docker build -t "forma-candidate:$stamp" "$candidate"
docker run --rm --network none --read-only --tmpfs /tmp -e NODE_ENV=test \
  -v "$candidate/tests:/app/tests:ro" "forma-candidate:$stamp" \
  sh -c 'node --test tests/*.test.mjs'
```

上面的隔离测试仅挂载测试源码，不挂载正式数据或服务密钥。某些主机的受限网络会阻止本地回环测试，出现失败时先排查并中止发布。浏览器测试只在具备 Playwright 和 Chrome 的开发环境运行。

应用启动抽查一条已有加密记录，密钥不符会拒绝启动。该保护无法证明全部记录完整。先在备份副本上验证升级兼容性。正式切换仅更新 app，使用原有数据库，前后端同版上线。备份服务镜像可在独立维护窗口验证后更新。

```sh
image=$(docker inspect -f '{{.Config.Image}}' "$old")
docker image tag "forma-candidate:$stamp" "$image"
docker compose up -d --no-deps --no-build --wait --wait-timeout 90 app
curl --fail https://your-domain.example/api/health
curl --fail https://your-domain.example/engine.mjs -o /dev/null
```

确认网站首页、指南、隐私页、游客生成与跟练、原有测试账户、授权选项、历史读写、导出、空白页和异常率。通过后将候选目录的 dist、server、package.json 和 Dockerfile 同步回工作目录，保留先前版本目录，并记录实际提交和镜像编号。若服务不健康或登录故障，在放开用户写入前执行以下回退。

```sh
docker image tag "forma-previous:$stamp" "$image"
docker compose up -d --no-deps --no-build --wait --wait-timeout 90 app
curl --fail https://your-domain.example/api/health
```

回退要同步还原对应版本的应用文件。不要切换项目名、重新生成 DATA_KEY 或删除数据卷。0.4 新增可选记录字段和独立统计表，旧版本不一定能保存新版记录。已有新版写入时优先修复前进，或选择支持这些字段的回退版本。切勿直接用旧备份覆盖新写入。灾难恢复时先保留当前快照，在隔离卷中使用匹配密钥验证 SQLite 完整性、登录和导出，确认恢复时间点和数据损失范围后再切换。

备份任务每日执行一次，成功后清理超过 7 天的同机备份。另行安排安全的异地副本与恢复演练。此文档是操作说明，不代表上述服务器动作已经完成。
