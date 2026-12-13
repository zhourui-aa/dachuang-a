# GDCIT 全栈镜像：构建 Vue 前端 + 运行 Express（同一服务托管前端页面与 /api）
# 适用于 Zeabur / 任意 Docker 平台

# ---------- 构建阶段 ----------
FROM node:24-slim AS build
WORKDIR /app

# 前端依赖 + 构建（.env.production 中 VITE_API_URL=/api，构建时打进产物）
COPY frontend/package*.json frontend/
RUN cd frontend && npm ci --include=dev
COPY frontend/ frontend/
RUN cd frontend && npm run build

# 后端依赖（仅生产依赖）
COPY server/package*.json server/
RUN cd server && npm ci --omit=dev

# ---------- 运行阶段 ----------
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080

COPY --from=build /app/server/node_modules server/node_modules
COPY server/package.json server/
COPY server/src server/src
COPY --from=build /app/frontend/dist frontend/dist

EXPOSE 8080
CMD ["node", "server/src/index.js"]
