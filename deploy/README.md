# GDCIT 免费部署（Render）

后端（Express + SQLite）同时托管前端构建产物，**一个服务、一个公网网址**。

## 一次性步骤

1. 登录 [Render](https://render.com)，用 GitHub 授权。
2. 右上角 **New → Blueprint**，选择本仓库 `zhourui-aa/dachuang-a` 的分支。
3. Render 会自动读取根目录的 `render.yaml` 创建免费 Web Service。
4. 创建时它会提示填写环境变量：
   - `DEEPSEEK_API_KEY` —— 填你的 DeepSeek 密钥（仓库里没有）
   - `JWT_SECRET` 会自动随机生成
5. 点击 **Deploy**，等构建完成，得到一个形如 `https://gdcit-xxxx.onrender.com` 的网址。

## 注意

- **免费实例闲置 15 分钟会休眠**，下次访问首次加载约 30–60 秒，属正常现象。
- **SQLite 数据不持久**：免费盘在重启/重新部署后清空，会回到种子数据（admin/student）。演示够用，别存重要数据。
- 首次冷启动若报 Node 版本相关错误，去 Settings → Environment 确认 `NODE_VERSION=24`。

## 本地开发不受影响

`npm run dev`（前端 6688）+ `npm run dev`（后端 3000）照旧可用。
