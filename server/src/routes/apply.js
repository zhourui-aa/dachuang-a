const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { ok, fail } = require('../utils');
const { auth, adminOnly } = require('../auth');

// 申请 + 关联项目的字段（前端列表可直接展示公司/类型/联系方式）
const APPLY_SELECT = `
	SELECT a.*, p.type AS type, p.companyName AS companyName, p.contactName AS contactName,
	       p.contactPhone AS contactPhone, p.contactWechat AS contactWechat, p.address AS address,
	       p.desc AS desc, p.price AS price, p.cycle AS cycle
	FROM applies a LEFT JOIN projects p ON p.id = a.projectId
`;

// 未通过审核时隐藏联系方式
function hideContactIfNotApproved(a) {
	if (a.status === 'approved' || a.status === 'completed') return a;
	return { ...a, contactName: '', contactPhone: '', contactWechat: '', address: '' };
}

// 学生：提交申请
router.post('/', auth, (req, res) => {
	const b = req.body || {};
	if (!b.projectId) return fail(res, '缺少项目');
	const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(b.projectId);
	if (!project) return fail(res, '项目不存在');
	if (!b.studentName || !b.studentPhone) return fail(res, '请填写姓名和手机号');
	const exist = db.prepare('SELECT id FROM applies WHERE projectId = ? AND studentId = ?').get(b.projectId, req.user.userName);
	if (exist) return fail(res, '你已申请过该项目');
	const info = db
		.prepare(
			`INSERT INTO applies (projectId,projectTitle,studentId,studentName,studentPhone,studentWechat,studentEmail,studentSchool,studentMajor,remark,status,createTime)
			 VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
		)
		.run(
			b.projectId, project.title, req.user.userName, b.studentName, b.studentPhone, b.studentWechat || '',
			b.studentEmail || '', b.studentSchool || '', b.studentMajor || '', b.remark || '', 'pending', new Date().toLocaleString()
		);
	ok(res, { id: info.lastInsertRowid }, '申请已提交，等待审核');
});

// 学生：我的申请
router.get('/mine', auth, (req, res) => {
	const list = db
		.prepare(`${APPLY_SELECT} WHERE a.studentId = ? ORDER BY a.id DESC`)
		.all(req.user.userName)
		.map(hideContactIfNotApproved);
	ok(res, { list, total: list.length });
});

// 学生：撤销申请（仅待审核）
router.delete('/:id', auth, (req, res) => {
	const a = db.prepare('SELECT * FROM applies WHERE id = ?').get(req.params.id);
	if (!a) return fail(res, '申请不存在');
	if (a.studentId !== req.user.userName) return fail(res, '无权操作', 403);
	if (a.status !== 'pending') return fail(res, '仅待审核的申请可撤销');
	db.prepare('DELETE FROM applies WHERE id = ?').run(req.params.id);
	ok(res, null, '已撤销申请');
});

// 管理员：收到的申请（我发布的项目）
router.get('/list', auth, adminOnly, (req, res) => {
	const ids = db.prepare('SELECT id FROM projects WHERE ownerId = ?').all(req.user.userName).map((p) => p.id);
	if (ids.length === 0) return ok(res, { list: [], total: 0 });
	const ph = ids.map(() => '?').join(',');
	const params = [...ids];
	let sql = `${APPLY_SELECT} WHERE a.projectId IN (${ph})`;
	if (req.query.status) { sql += ' AND a.status = ?'; params.push(req.query.status); }
	sql += ' ORDER BY a.id DESC';
	const list = db.prepare(sql).all(...params);
	ok(res, { list, total: list.length });
});

// 管理员：接出项目（已通过 / 已完成）
router.get('/awarded', auth, adminOnly, (req, res) => {
	const ids = db.prepare('SELECT id FROM projects WHERE ownerId = ?').all(req.user.userName).map((p) => p.id);
	if (ids.length === 0) return ok(res, { list: [], total: 0 });
	const ph = ids.map(() => '?').join(',');
	const params = [...ids];
	let sql = `${APPLY_SELECT} WHERE a.projectId IN (${ph}) AND a.status IN ('approved','completed')`;
	if (req.query.status === 'approved' || req.query.status === 'completed') { sql += ' AND a.status = ?'; params.push(req.query.status); }
	sql += ' ORDER BY a.id DESC';
	const list = db.prepare(sql).all(...params);
	ok(res, { list, total: list.length });
});

// 管理员：审核（通过 / 拒绝，可带理由）
router.put('/:id/status', auth, adminOnly, (req, res) => {
	const { status, reason } = req.body || {};
	if (status !== 'approved' && status !== 'rejected') return fail(res, '状态不合法');
	const a = db.prepare('SELECT a.id, p.ownerId FROM applies a JOIN projects p ON p.id = a.projectId WHERE a.id = ?').get(req.params.id);
	if (!a) return fail(res, '申请不存在');
	if (a.ownerId !== req.user.userName) return fail(res, '只能审核自己项目的申请', 403);
	db.prepare('UPDATE applies SET status = ?, reason = ? WHERE id = ?').run(status, reason || '', req.params.id);
	ok(res, null, status === 'approved' ? '已通过' : '已拒绝');
});

// 管理员：确定完成
router.put('/:id/complete', auth, adminOnly, (req, res) => {
	const a = db.prepare('SELECT a.id, p.ownerId FROM applies a JOIN projects p ON p.id = a.projectId WHERE a.id = ?').get(req.params.id);
	if (!a) return fail(res, '申请不存在');
	if (a.ownerId !== req.user.userName) return fail(res, '无权操作', 403);
	db.prepare("UPDATE applies SET status = 'completed' WHERE id = ?").run(req.params.id);
	ok(res, null, '已标记完成');
});

module.exports = router;
