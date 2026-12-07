// 统一响应格式：{ code, msg, data }，code === 0 表示成功（与前端 request.ts 约定一致）
function ok(res, data = null, msg = '') {
	res.json({ code: 0, msg, data });
}
function fail(res, msg = '操作失败', code = 1) {
	res.json({ code, msg });
}
module.exports = { ok, fail };
