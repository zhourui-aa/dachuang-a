// 加载 .env（Node 内置，无需 dotenv；必须在 require 路由前）
try {
	process.loadEnvFile();
} catch (e) {
	/* 没有 .env 文件时忽略 */
}

const express = require('express');
const cors = require('cors');
const path = require('path');
require('./db'); // 初始化数据库 + 种子数据

const app = express();
app.use(cors());
app.use(express.json());

// 请求日志（方法 / 路径 / 状态码 / 耗时）
app.use((req, res, next) => {
	const start = Date.now();
	res.on('finish', () => {
		console.log(`[${new Date().toLocaleString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
	});
	next();
});

// 路由：同时挂载根路径与 /api 前缀
// - 本地开发：前端直连 http://127.0.0.1:3000/user 等
// - 生产同源：前端通过 /api/user 调用
const routers = {
	user: require('./routes/user'),
	project: require('./routes/project'),
	apply: require('./routes/apply'),
	ai: require('./routes/ai'),
};
for (const [name, router] of Object.entries(routers)) {
	app.use('/' + name, router);
	app.use('/api/' + name, router);
}

// 健康检查
app.get('/health', (req, res) => res.json({ code: 0, msg: 'GDCIT 后端服务运行中', data: null }));

// 托管前端构建产物（frontend/dist）。本地未构建时目录不存在，express.static 会自动跳过
app.use(express.static(path.join(__dirname, '..', '..', 'frontend', 'dist')));

// 404
app.use((req, res) => res.json({ code: 404, msg: '接口不存在: ' + req.method + ' ' + req.path }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('[GDCIT] server running at http://127.0.0.1:' + PORT));
