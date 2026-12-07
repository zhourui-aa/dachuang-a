// 加载 .env（Node 内置，无需 dotenv；必须在 require 路由前）
try {
	process.loadEnvFile();
} catch (e) {
	/* 没有 .env 文件时忽略 */
}

const express = require('express');
const cors = require('cors');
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

// 路由
app.use('/user', require('./routes/user'));
app.use('/project', require('./routes/project'));
app.use('/apply', require('./routes/apply'));
app.use('/ai', require('./routes/ai'));

// 健康检查
app.get('/', (req, res) => res.json({ code: 0, msg: 'GDCIT 后端服务运行中', data: null }));

// 404
app.use((req, res) => res.json({ code: 404, msg: '接口不存在: ' + req.method + ' ' + req.path }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('[GDCIT] server running at http://127.0.0.1:' + PORT));
