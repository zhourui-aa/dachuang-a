# GDCIT 目录结构整理实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将后端整体迁入 `server/`，前端 `views/` 拆分为 `business/`、`common/`、`_demo/`，不改业务逻辑、接口和 URL。

**Architecture:** 纯文件迁移 + 路径引用更新。后端 `src/db.js` 已使用 `__dirname/../data`，迁移后无需改代码；前端只改 `router/route.ts` 的组件 import 和约 10 处页面内绝对引用。项目无 git，用一份同级备份替代版本控制，并在关键节点做运行时冒烟验证。

**Tech Stack:** Express 5 + node:sqlite（后端，端口 3000）；Vue 3 + Vite 4 + Element Plus（前端，端口 6688，Vite 代理 `/api` → 3000）。

**前置状态（2026-11-13 已完成）：** 已删除 `frontend/node_modules.zip`、`frontend/dist`、`frontend/vite-dev.log`。

---

## File Structure

```
GDCIT/
├── frontend/src/
│   ├── views/business/{home,marketplace,project,myProject,audit,awarded,ai,personal,system/{role,dept}}
│   ├── views/common/{login,error,link,pageSetting}
│   ├── views/_demo/{chart,fun,make,menu,params,tools,visualizing,pages,system/dic}
│   └── router/route.ts            # 仅改 import 路径 + 删除演示路由块
├── server/{src,data,.env,package.json,package-lock.json,node_modules}
├── docs/{待接入后端接口清单.md, superpowers/...}
├── .gitignore                     # 去重 frontend/node_modules/
└── README.md                      # 新增
```

---

### Task 1: 全量备份 + 停掉运行中的服务

**Files:**
- Create: `../GDCIT-backup-20261113/`（与 `GDCIT/` 同级）

- [ ] **Step 1: 备份（排除 node_modules 和 .idea）**

```bash
cd /Users/zhuanzmima0000/Downloads/大创
rm -rf GDCIT-backup-20261113
mkdir -p GDCIT-backup-20261113
rsync -a --exclude 'node_modules' --exclude '.idea' GDCIT/ GDCIT-backup-20261113/
du -sh GDCIT-backup-20261113
```

Expected: 输出约几 MB 的备份目录大小，不报错。

- [ ] **Step 2: 停止后端（Claude 后台任务 bq5jqc64x）**

用 TaskStop 停止 task id `bq5jqc64x`，或：

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN -t | xargs -r kill
```

- [ ] **Step 3: 停止前端 dev server**

```bash
lsof -nP -iTCP:6688 -sTCP:LISTEN -t | xargs -r kill
lsof -nP -iTCP:6689 -sTCP:LISTEN -t | xargs -r kill
```

Expected: 再次执行 `lsof -nP -iTCP:3000 -sTCP:LISTEN` / `-iTCP:6688` 无输出。

---

### Task 2: 后端迁入 `server/`

**Files:**
- Move: `src/` → `server/src/`
- Move: `data/` → `server/data/`
- Move: `.env` → `server/.env`
- Move: `package.json`、`package-lock.json` → `server/`
- Move: `node_modules/` → `server/node_modules/`
- Move: `待接入后端接口清单.md` → `docs/待接入后端接口清单.md`

- [ ] **Step 1: 执行迁移**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT
mkdir -p server docs
mv src server/src
mv data server/data
mv .env server/.env
mv package.json server/package.json
mv package-lock.json server/package-lock.json
mv node_modules server/node_modules
mv 待接入后端接口清单.md docs/待接入后端接口清单.md
```

- [ ] **Step 2: 核对目录**

```bash
ls -a /Users/zhuanzmima0000/Downloads/大创/GDCIT
ls /Users/zhuanzmima0000/Downloads/大创/GDCIT/server
ls /Users/zhuanzmima0000/Downloads/大创/GDCIT/server/src
```

Expected: 根目录只剩 `frontend/ server/ docs/ .idea/ .gitignore`（外加备份在上一级）；`server/` 含 `src data .env package.json package-lock.json node_modules`；`server/src` 含 `index.js db.js auth.js utils.js routes prompts`。

- [ ] **Step 3: 启动后端并冒烟**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/server && node src/index.js
```

后台运行后：

```bash
curl -s -m 3 http://127.0.0.1:3000/
```

Expected: `{"code":0,"msg":"GDCIT 后端服务运行中","data":null}`

- [ ] **Step 4: 登录接口冒烟**

```bash
curl -s -m 3 -X POST http://127.0.0.1:3000/user/signIn \
  -H 'Content-Type: application/json' \
  -d '{"userName":"admin","password":"123456"}'
```

Expected: 返回 JSON 且 `code` 为 0，`data.token` 非空。

---

### Task 3: 前端演示页归档到 `_demo/`

**Files:**
- Create: `frontend/src/views/_demo/`
- Move: `chart fun make menu params tools visualizing pages` → `_demo/`
- Move: `system/dic` → `_demo/system/dic/`

- [ ] **Step 1: 先把 filtering 摘出来（它是业务页）**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src/views
mkdir -p _demo/system business/marketplace
mv pages/filtering/index.vue pages/filtering/details.vue pages/filtering/details1.vue \
   pages/filtering/applyDialog.vue pages/filtering/mock.ts business/marketplace/
rmdir pages/filtering
```

Expected: `business/marketplace/` 含 `index.vue details.vue details1.vue applyDialog.vue mock.ts`。

- [ ] **Step 2: 归档演示目录**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src/views
mv chart fun make menu params tools visualizing pages _demo/
mv system/dic _demo/system/dic
```

Expected: `_demo/` 含 `chart fun make menu params tools visualizing pages system/`；`views/` 只剩 `_demo business system` 等业务/通用目录。

---

### Task 4: 前端业务页与通用页归类

**Files:**
- Move: `views/{home,project,myProject,audit,awarded,ai,personal}` → `views/business/`
- Move: `views/system/{role,dept}` → `views/business/system/`
- Move: `views/{login,error,link,pageSetting}` → `views/common/`

- [ ] **Step 1: 业务页**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src/views
mv home project myProject audit awarded ai personal business/
mv system/role system/dept business/system/
rmdir system
```

Expected: `business/` 含 `home marketplace project myProject audit awarded ai personal system`；`views/system` 已不存在。

- [ ] **Step 2: 通用页**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src/views
mkdir -p common
mv login error link pageSetting common/
```

Expected: `views/` 顶层只剩 `_demo/ business/ common/`。

---

### Task 5: 更新 `frontend/src/router/route.ts`

**Files:**
- Modify: `frontend/src/router/route.ts`

> 行号基于迁移前状态（750 行文件）。删除操作必须**从大到小**执行，避免行号偏移。

- [ ] **Step 1: 替换组件 import 路径**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src/router
perl -pi -e "s|'/@/views/home/index.vue'|'/@/views/business/home/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/system/role/index.vue'|'/@/views/business/system/role/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/system/dept/index.vue'|'/@/views/business/system/dept/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/pages/filtering/details.vue'|'/@/views/business/marketplace/details.vue'|g" route.ts
perl -pi -e "s|'/@/views/pages/filtering/details1.vue'|'/@/views/business/marketplace/details1.vue'|g" route.ts
perl -pi -e "s|'/@/views/pages/filtering/index.vue'|'/@/views/business/marketplace/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/myProject/index.vue'|'/@/views/business/myProject/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/ai/index.vue'|'/@/views/business/ai/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/project/index.vue'|'/@/views/business/project/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/audit/index.vue'|'/@/views/business/audit/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/awarded/index.vue'|'/@/views/business/awarded/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/personal/index.vue'|'/@/views/business/personal/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/link/index.vue'|'/@/views/common/link/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/pageSetting/index.vue'|'/@/views/common/pageSetting/index.vue'|g" route.ts
perl -pi -e "s|'/@/views/error/404.vue'|'/@/views/common/error/404.vue'|g" route.ts
perl -pi -e "s|'/@/views/error/401.vue'|'/@/views/common/error/401.vue'|g" route.ts
perl -pi -e "s|'/@/views/login/index.vue'|'/@/views/common/login/index.vue'|g" route.ts
perl -pi -e "s|/views/system/menu/component/addMenu.vue|/views/_demo/system/menu/component/addMenu.vue|g" route.ts
```

- [ ] **Step 2: 删除演示路由块（从大到小）**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src/router
sed -i '' '731,750d' route.ts   # staticRoutes 中的 visualizingDemo1/2 及其注释
sed -i '' '657,686d' route.ts   # 注释：iframesOne / iframesTwo
sed -i '' '612,626d' route.ts   # 注释：tools
sed -i '' '582,596d' route.ts   # 生效中：/chart
sed -i '' '544,581d' route.ts   # 生效中：/visualizing
sed -i '' '462,543d' route.ts   # 注释：params
sed -i '' '98,226d'  route.ts   # 注释：menu
```

Expected after edits（无输出即成功）；随后：

```bash
grep -nE "views/(chart|visualizing|pages|menu|params|tools)" route.ts
```

Expected: 无匹配（`addMenu.vue` 已改为 `_demo` 路径，不命中）。

- [ ] **Step 3: 语法检查**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend
npx tsc --noEmit -p tsconfig.json
```

Expected: 无语法错误（允许模板既有类型告警，但本次不新增）。

---

### Task 6: 更新页面内部绝对引用

**Files:**
- Modify: `views/business/project/index.vue`
- Modify: `views/business/marketplace/details.vue`
- Modify: `views/business/system/role/index.vue`
- Modify: `views/business/system/dept/index.vue`
- Modify: `views/common/login/index.vue`
- Modify: `views/_demo/system/dic/index.vue`
- Modify: `views/_demo/chart/index.vue`
- Modify: `views/_demo/make/tableDemo/index.vue`

- [ ] **Step 1: 批量替换**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src/views
perl -pi -e "s|/views/project/dialog.vue|/views/business/project/dialog.vue|g" business/project/index.vue
perl -pi -e "s|/views/pages/filtering/applyDialog.vue|/views/business/marketplace/applyDialog.vue|g" business/marketplace/details.vue
perl -pi -e "s|/views/system/role/dialog.vue|/views/business/system/role/dialog.vue|g" business/system/role/index.vue
perl -pi -e "s|/views/system/dept/dialog.vue|/views/business/system/dept/dialog.vue|g" business/system/dept/index.vue
perl -pi -e "s|/views/login/component/|/views/common/login/component/|g" common/login/index.vue
perl -pi -e "s|/views/system/dic/dialog.vue|/views/_demo/system/dic/dialog.vue|g" _demo/system/dic/index.vue
perl -pi -e "s|/views/chart/chart|/views/_demo/chart/chart|g; s|/views/chart/head.vue|/views/_demo/chart/head.vue|g" _demo/chart/index.vue
perl -pi -e "s|/views/make/tableDemo/search.vue|/views/_demo/make/tableDemo/search.vue|g" _demo/make/tableDemo/index.vue
```

- [ ] **Step 2: 确认无残留旧路径**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src
grep -rnE "/@/views/(pages|chart|visualizing|menu|params|tools|system/dic|login|error|link|pageSetting|home|project|myProject|audit|awarded|ai|personal)/" . --include='*.vue' --include='*.ts' || echo "OK: 无旧引用"
```

Expected: 仅可能命中 `_demo/` 内的新路径；若命中 `business/`、`common/` 内的新路径属正常。任何指向旧目录（如 `/@/views/pages/`）的命中都必须修正。

---

### Task 7: `.gitignore` 与 `README.md`

**Files:**
- Modify: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: 重写 `.gitignore`**

```
node_modules/
data/
.env
frontend/dist/
*.log
.DS_Store
```

- [ ] **Step 2: 新建 `README.md`**

```markdown
# GDC IT 技术平台

GDCIT 外包项目平台：Vue 3 前端 + Express/SQLite 后端。

## 目录结构

- `frontend/` — Vue 3 + Vite + Element Plus 前端，端口 6688
- `server/` — Express + SQLite 后端，端口 3000；数据库文件 `server/data/gdcit.db`
- `docs/` — 设计文档与接口清单

## 启动

后端：

```bash
cd server
npm run dev        # 或 npm start
```

前端：

```bash
cd frontend
npm run dev
```

浏览器打开 http://localhost:6688 。Vite 将 `/api` 代理到 `http://127.0.0.1:3000`。

## 账号

- 管理员：admin / 123456
- 学生：student / 123456
```

---

### Task 8: 全量验证

**Files:** 无改动，仅验证。

- [ ] **Step 1: 后端**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/server && node src/index.js
```

后台启动后：

```bash
curl -s -m 3 http://127.0.0.1:3000/ && echo
curl -s -m 3 -X POST http://127.0.0.1:3000/user/signIn \
  -H 'Content-Type: application/json' \
  -d '{"userName":"admin","password":"123456"}'
```

Expected: 健康检查 `code:0`；登录返回 `code:0` 且带 token。

- [ ] **Step 2: 前端 dev server**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend && npm run dev
```

后台启动后：

```bash
curl -s -o /dev/null -w "%{http_code}\n" -m 5 http://127.0.0.1:6688/
curl -s -m 5 http://127.0.0.1:6688/api/
```

Expected: `200`；`/api/` 返回后端健康检查 JSON。

- [ ] **Step 3: 浏览器逐页验证（用 `open http://localhost:6688/`）**

以 admin 登录后确认：
- 左侧菜单**没有**「大数据图表」「数据可视化」；
- `/home`、`/pages/app`、`/myProject`、`/ai`、`/project`、`/audit`、`/awarded`、`/personal`、`/system/role`、`/system/dept`、`/link`、`/pageSetting` 均可正常渲染，无白屏；
- 浏览器控制台无模块加载失败（Failed to fetch dynamically imported module）。

- [ ] **Step 4: 生产构建**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend && npm run build
```

Expected: 构建成功，生成 `frontend/dist/`。

- [ ] **Step 5: 残留检查**

```bash
cd /Users/zhuanzmima0000/Downloads/大创/GDCIT/frontend/src
grep -rn "/@/views/pages/" . || echo "OK"
grep -rnE "/@/views/(chart|visualizing|menu|params|tools)/" . || echo "OK"
```

Expected: 两行均输出 `OK`。

- [ ] **Step 6: 备份清理（询问用户后执行）**

```bash
rm -rf /Users/zhuanzmima0000/Downloads/大创/GDCIT-backup-20261113
```

只有用户确认验证通过后才执行。

---

## Self-Review

- **Spec coverage:** 备份（Task 1）、后端迁移（Task 2）、演示归档（Task 3）、业务/通用归类（Task 4）、路由更新（Task 5）、内部引用（Task 6）、.gitignore/README（Task 7）、验证（Task 8）——覆盖设计文档第 3–6 节全部要求。
- **Placeholder scan:** 所有命令、路径、替换规则均为实际内容；无 TBD/TODO。
- **Type consistency:** 路径映射在 Task 2–7 与设计文档 4.1–4.4 一致；`pages/filtering` 统一映射为 `business/marketplace`。
- **Note:** 无 git 仓库，原 skill 的 "frequent commits" 由 Task 1 的全量备份 + Task 8 的运行时验证替代。
