# GDC IT 技术平台

GDCIT 外包项目平台：Vue 3 前端 + Express/SQLite 后端。

## 目录结构

- `frontend/` — Vue 3 + Vite + Element Plus 前端，端口 6688
- `server/` — Express + SQLite 后端，端口 3000；数据库文件 `server/data/gdcit.db`
- `docs/` — 设计文档与接口清单

前端 `src/views/` 分为三组：

- `business/` — GDCIT 业务页（首页、外包列表、项目管理、审核、能力报告、个人中心、系统设置等）
- `common/` — 通用页（登录、401/404、外链、页面设置）
- `_demo/` — vue-next-admin 模板演示页归档，不挂路由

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
