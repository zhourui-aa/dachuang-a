# GDCIT 目录结构整理设计（2026-11-13）

## 1. 背景与目标

当前仓库存在三类结构问题：

1. **根目录前后端不对称**：后端源码（`src/`、`data/`、`.env`、`package.json`）直接放在仓库根目录，前端却在 `frontend/` 子目录。
2. **前端 views 业务与模板演示页混杂**：vue-next-admin 模板的演示页与 GDCIT 业务页平铺在同一层，且部分演示页仍挂在路由菜单上。
3. **根目录杂物**：`frontend/node_modules.zip`（152MB）、`frontend/dist`、`frontend/vite-dev.log`。已于 2026-11-13 删除。

目标：

- 仓库根目录只保留 `frontend/`、`server/`、`docs/`、IDE/版本控制配置与 README。
- 前端 `views/` 按 **业务 / 通用 / 演示** 三分。
- 不改动任何业务逻辑、接口、URL 路径与数据库数据。

## 2. 非目标

- 不重新设计后端内部结构（后端保持 `src/{index.js, db.js, auth.js, utils.js, routes/, prompts/}`）。
- 不重命名 API 模块、store、i18n key。
- 不删除模板的基础设施（`layout/`、`components/`、`utils/`、`theme/` 等）。
- 不改动前端路由 URL（仅改组件的 import 路径）。

## 3. 目标结构

```
GDCIT/
├── frontend/
│   ├── src/
│   │   ├── views/
│   │   │   ├── business/
│   │   │   │   ├── home/            # 首页
│   │   │   │   ├── marketplace/     # ← views/pages/filtering（外包列表/详情/申请弹窗/mock）
│   │   │   │   ├── project/         # 管理员：项目管理
│   │   │   │   ├── myProject/       # 学生：我的项目
│   │   │   │   ├── audit/           # 管理员：审核
│   │   │   │   ├── awarded/         # 管理员：已中标
│   │   │   │   ├── ai/              # 能力报告
│   │   │   │   ├── personal/        # 个人中心
│   │   │   │   └── system/          # role/、dept/（原 system 目录）
│   │   │   ├── common/              # 通用页
│   │   │   │   ├── login/           # 登录
│   │   │   │   ├── error/           # 401/404
│   │   │   │   ├── link/            # 外链页（模板自带、仍在路由中）
│   │   │   │   └── pageSetting/     # 页面设置（模板自带、仍在路由中）
│   │   │   └── _demo/               # 模板演示页归档（不挂路由）
│   │   │       ├── chart/
│   │   │       ├── fun/
│   │   │       ├── make/
│   │   │       ├── menu/
│   │   │       ├── params/
│   │   │       ├── tools/
│   │   │       ├── visualizing/
│   │   │       ├── pages/           # 原 pages 下除 filtering 外的全部演示页
│   │   │       └── system/dic/      # 字典演示页（原本就未挂路由）
│   │   └── ...（api/assets/components/directive/i18n/layout/router/stores/theme/types/utils 不动）
│   └── ...
├── server/                          # 原根目录后端整体迁入
│   ├── src/{index.js, db.js, auth.js, utils.js, routes/, prompts/}
│   ├── data/gdcit.db
│   ├── .env
│   ├── package.json
│   ├── package-lock.json
│   └── node_modules/
├── docs/
│   ├── superpowers/specs/2026-11-13-package-restructure-design.md
│   └── 待接入后端接口清单.md        # 从根目录迁入
├── .idea/
├── .gitignore
└── README.md                        # 新增
```

## 4. 文件迁移清单

### 4.1 后端 → `server/`

移动（保持内部结构不变）：

| 原路径 | 新路径 |
|---|---|
| `src/` | `server/src/` |
| `data/` | `server/data/` |
| `.env` | `server/.env` |
| `package.json` | `server/package.json` |
| `package-lock.json` | `server/package-lock.json` |
| `node_modules/` | `server/node_modules/` |
| `待接入后端接口清单.md` | `docs/待接入后端接口清单.md` |

后端代码无需修改：`src/db.js` 使用 `path.join(__dirname, '..', 'data')`，迁移后仍指向 `server/data/`；`src/index.js` 的 `process.loadEnvFile()` 以进程 cwd 为准，启动命令改为在 `server/` 下执行即可。

### 4.2 前端 views

| 原路径 | 新路径 |
|---|---|
| `views/home/` | `views/business/home/` |
| `views/pages/filtering/` | `views/business/marketplace/` |
| `views/project/` | `views/business/project/` |
| `views/myProject/` | `views/business/myProject/` |
| `views/audit/` | `views/business/audit/` |
| `views/awarded/` | `views/business/awarded/` |
| `views/ai/` | `views/business/ai/` |
| `views/personal/` | `views/business/personal/` |
| `views/system/role/`、`views/system/dept/` | `views/business/system/role/`、`views/business/system/dept/` |
| `views/system/dic/` | `views/_demo/system/dic/` |
| `views/login/` | `views/common/login/` |
| `views/error/` | `views/common/error/` |
| `views/link/` | `views/common/link/` |
| `views/pageSetting/` | `views/common/pageSetting/` |
| `views/chart/` | `views/_demo/chart/` |
| `views/fun/` | `views/_demo/fun/` |
| `views/make/` | `views/_demo/make/` |
| `views/menu/` | `views/_demo/menu/` |
| `views/params/` | `views/_demo/params/` |
| `views/tools/` | `views/_demo/tools/` |
| `views/visualizing/` | `views/_demo/visualizing/` |
| `views/pages/*`（除 filtering） | `views/_demo/pages/*` |

### 4.3 路由改动（`frontend/src/router/route.ts`）

1. 业务路由组件路径按 4.2 更新：
   - `/home`、`/myProject`、`/ai`、`/project`、`/audit`、`/awarded`、`/personal`
   - `/system/role`、`/system/dept`
   - `/pages/*` 共 9 条：2 条 details 分别指向 `views/business/marketplace/details.vue`、`details1.vue`，其余 7 条统一指向 `views/business/marketplace/index.vue`
   - `/link`、`/pageSetting`
2. 删除仍在生效的演示路由：
   - `dynamicRoutes` 中的 `/chart`、`/visualizing`（含子路由）
   - `staticRoutes` 中的 `/visualizingDemo1`、`/visualizingDemo2`
3. 删除已失效的注释路由块：`menu`、`params`、`tools`、`iframesOne`、`iframesTwo`。
4. `staticRoutes` 中 `/login` → `views/common/login/index.vue`；`notFoundAndNoPower` 的 404/401 → `views/common/error/`。
5. 路由 `path`、`name`、`meta`（含 i18n key、roles、icon）全部保持不变，URL 不变。

### 4.4 页面内部绝对路径（约 10 处）

| 文件 | 引用 |
|---|---|
| `business/project/index.vue` | `/@/views/business/project/dialog.vue` |
| `business/marketplace/details.vue` | `/@/views/business/marketplace/applyDialog.vue` |
| `business/system/role/index.vue` | `/@/views/business/system/role/dialog.vue` |
| `business/system/dept/index.vue` | `/@/views/business/system/dept/dialog.vue` |
| `common/login/index.vue` | `/@/views/common/login/component/{account,mobile,scan}.vue` |
| `_demo/system/dic/index.vue` | `/@/views/_demo/system/dic/dialog.vue` |
| `_demo/chart/index.vue` | `/@/views/_demo/chart/{chart.ts,head.vue}` |
| `_demo/make/tableDemo/index.vue` | `/@/views/_demo/make/tableDemo/search.vue` |

目录内的相对引用（`./mock`、`./images/...` 等）随目录移动，无需修改。

### 4.5 其他

- `router/backEnd.ts` 的 `import.meta.glob('../views/**/*.{vue,tsx}')` 保持可用；当前 `isRequestRoutes: false`，后端控制路由未启用，本次不调整其路径映射约定。
- `.gitignore`：确认 `node_modules/`、`data/`、`.env`、`frontend/dist/`、`*.log` 规则仍覆盖新结构（通用模式已覆盖），删除重复的 `frontend/node_modules/` 行。
- 新增根目录 `README.md`：项目简介、目录说明、前后端启动命令（`cd server && npm run dev`、`cd frontend && npm run dev`）、端口（3000 / 6688）与 Vite 代理说明。

## 5. 实施顺序

1. 全量备份到仓库同级 `GDCIT-backup-20261113/`（排除各 `node_modules/` 与 `.idea/`）。
2. 后端目录迁移（`git mv` 不可用，使用 `mv`），核对 `server/src/db.js` 路径逻辑。
3. 前端 views 目录迁移与文件移动。
4. 更新 `route.ts` 与页面内部引用；删除演示路由。
5. 更新 `.gitignore`，新增 `README.md`。
6. 全量 `grep` 检查是否残留已迁移的旧路径。
7. 验证（见第 6 节）。

## 6. 验证标准

**后端**：`cd server && npm run dev` 启动成功；`curl http://127.0.0.1:3000/` 返回 `{"code":0,"msg":"GDCIT 后端服务运行中"}`；登录接口 `POST /user/signIn` 返回 200。

**前端**：`cd frontend && npm run dev` 启动成功；浏览器登录后：
- 左侧菜单不再出现「大数据图表」「数据可视化」；
- `/home`、`/pages/app`（外包列表）、`/myProject`、`/ai`、`/project`、`/audit`、`/awarded`、`/personal`、`/system/role`、`/system/dept`、`/link`、`/pageSetting` 均能正常渲染，无 404 / 白屏；
- 控制台无模块加载失败。

**构建**：`cd frontend && npm run build` 成功产出 `dist/`。

**残留检查**：
- `grep -rn "/@/views/\(chart\|fun\|make\|menu\|params\|tools\|visualizing\|system/dic\)" frontend/src` 无匹配；
- `grep -rn "/@/views/pages/" frontend/src` 无匹配（filtering 已迁移为 marketplace）。

## 7. 回滚

迁移前备份位于仓库同级 `GDCIT-backup-20261113/`，覆盖即可完整回滚。验证通过并经用户确认后删除备份。

## 8. 风险

- 项目无 git，所有删除/移动均不可恢复 → 依赖第 5 节第 1 步的备份。
- 模板中可能有未被静态引用的动态路径（如后端控制路由的菜单 component 字符串）→ 当前未启用，且已确认 `isRequestRoutes: false`。
- 正在运行的 Vite dev server 在目录移动后需重启。
