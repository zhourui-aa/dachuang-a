const express = require('express');
const router = express.Router();
const { db, serviceTypeList, companyPool, imgPool } = require('../db');
const { ok, fail } = require('../utils');
const { auth, adminOnly } = require('../auth');

// 种类字典
router.get('/serviceType', (req, res) => ok(res, serviceTypeList));

// 按 owner 固定分配一家公司（保证同一管理员发布的项目公司信息一致）
function pickCompany(owner) {
	let h = 0;
	for (const ch of String(owner)) h = (h + ch.charCodeAt(0)) % companyPool.length;
	return companyPool[h];
}

// 隐藏联系方式（未通过审核的学生 / 列表页不可见）
const CONTACT_FIELDS = ['contactName', 'contactPhone', 'contactWechat', 'address'];
function hideContact(p) {
	const o = { ...p };
	CONTACT_FIELDS.forEach((k) => (o[k] = ''));
	return o;
}

// 学生端：项目列表（筛选/排序/分页）
router.get('/list', (req, res) => {
	const { serviceType, level, priceRange, sort, keyword, pageNum = 1, pageSize = 10 } = req.query;
	const where = ['status = 1'];
	const params = [];
	if (serviceType) { where.push('type = ?'); params.push(serviceType); }
	if (level) { where.push('level = ?'); params.push(level); }
	if (keyword) { where.push('title LIKE ?'); params.push('%' + keyword + '%'); }
	if (priceRange === '1万以下') where.push('price < 10000');
	else if (priceRange === '1-5万') where.push('price >= 10000 AND price < 50000');
	else if (priceRange === '5-10万') where.push('price >= 50000 AND price < 100000');
	else if (priceRange === '10万以上') where.push('price >= 100000');
	const whereSql = 'WHERE ' + where.join(' AND ');
	let orderSql = 'ORDER BY id DESC';
	if (sort === '预算从高到低') orderSql = 'ORDER BY price DESC';
	else if (sort === '工期从短到长') orderSql = 'ORDER BY cycle ASC';
	else if (sort === '最新发布') orderSql = 'ORDER BY id DESC';
	const total = db.prepare(`SELECT COUNT(*) AS c FROM projects ${whereSql}`).get(...params).c;
	const offset = (Number(pageNum) - 1) * Number(pageSize);
	const list = db.prepare(`SELECT * FROM projects ${whereSql} ${orderSql} LIMIT ? OFFSET ?`).all(...params, Number(pageSize), offset).map(hideContact);
	ok(res, { list, total });
});

// 项目详情（需登录；联系方式仅发布者本人、或申请已通过的学生可见）
router.get('/detail/:id', auth, (req, res) => {
	const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
	if (!project) return fail(res, '项目不存在');
	const isOwner = project.ownerId === req.user.userName;
	const myApply = db
		.prepare('SELECT id, status, reason FROM applies WHERE projectId = ? AND studentId = ? ORDER BY id DESC LIMIT 1')
		.get(req.params.id, req.user.userName);
	const canSeeContact = isOwner || (myApply && (myApply.status === 'approved' || myApply.status === 'completed'));
	const data = canSeeContact ? { ...project } : hideContact(project);
	data.myApplyStatus = myApply ? myApply.status : '';
	data.myApplyId = myApply ? myApply.id : '';
	data.myApplyReason = myApply ? myApply.reason || '' : '';
	ok(res, data);
});

// 管理员：我发布的项目
router.get('/mine', auth, adminOnly, (req, res) => {
	const list = db.prepare('SELECT * FROM projects WHERE ownerId = ? ORDER BY id DESC').all(req.user.userName);
	ok(res, { list, total: list.length });
});

// 管理员：新增项目
router.post('/', auth, adminOnly, (req, res) => {
	const b = req.body || {};
	if (!b.title) return fail(res, '请填写项目名称');
	const c = pickCompany(req.user.userName);
	const info = db
		.prepare(
			`INSERT INTO projects (title,type,level,cycle,price,desc,status,ownerId,ownerName,companyName,contactName,contactPhone,contactWechat,address,img,createTime)
			 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
		)
		.run(
			b.title, b.type || '', b.level || '', Number(b.cycle) || 0, Number(b.price) || 0, b.desc || '',
			b.status === false ? 0 : 1, req.user.userName, req.user.userName,
			b.companyName || c.companyName, b.contactName || c.contactName, b.contactPhone || c.contactPhone,
			b.contactWechat || c.contactWechat, b.address || c.address, imgPool[Math.floor(Math.random() * imgPool.length)], new Date().toLocaleString()
		);
	ok(res, { id: info.lastInsertRowid }, '新增成功');
});

// 管理员：修改（仅自己的）
router.put('/:id', auth, adminOnly, (req, res) => {
	const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
	if (!project) return fail(res, '项目不存在');
	if (project.ownerId !== req.user.userName) return fail(res, '只能修改自己发布的项目', 403);
	const b = req.body || {};
	db.prepare(`UPDATE projects SET title=?, type=?, level=?, cycle=?, price=?, desc=?, status=? WHERE id=?`).run(
		b.title, b.type, b.level, Number(b.cycle) || 0, Number(b.price) || 0, b.desc, b.status === false ? 0 : 1, req.params.id
	);
	ok(res, null, '修改成功');
});

// 管理员：删除（仅自己的）
router.delete('/:id', auth, adminOnly, (req, res) => {
	const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
	if (!project) return fail(res, '项目不存在');
	if (project.ownerId !== req.user.userName) return fail(res, '只能删除自己发布的项目', 403);
	db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
	db.prepare('DELETE FROM applies WHERE projectId = ?').run(req.params.id);
	ok(res, null, '删除成功');
});

module.exports = router;
