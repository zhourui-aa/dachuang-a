const jwt = require('jsonwebtoken');
const { fail } = require('./utils');

// 生产环境请通过 .env 提供 JWT_SECRET；未提供时回退到默认值（仅限本地开发）
const SECRET = process.env.JWT_SECRET || 'gdcit-secret-key-2026';

// 签发 token（前端以 Authorization 头直接携带，无 Bearer 前缀）
function sign(user) {
	return jwt.sign({ id: user.id, userName: user.userName, role: user.role }, SECRET, { expiresIn: '7d' });
}
// 登录校验中间件
function auth(req, res, next) {
	const token = req.headers['authorization'];
	if (!token) return fail(res, '未登录或登录已失效', 401);
	try {
		req.user = jwt.verify(token, SECRET);
		next();
	} catch (e) {
		return fail(res, '登录已失效，请重新登录', 401);
	}
}
// 仅管理员
function adminOnly(req, res, next) {
	if (!req.user || req.user.role !== 'admin') return fail(res, '无权限', 403);
	next();
}
module.exports = { sign, auth, adminOnly, SECRET };
