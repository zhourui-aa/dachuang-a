const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { ok, fail } = require('../utils');
const { sign, auth } = require('../auth');

// 登录
router.post('/signIn', (req, res) => {
	const { userName, password } = req.body || {};
	if (!userName || !password) return fail(res, '请输入账号和密码');
	const user = db.prepare('SELECT * FROM users WHERE userName = ?').get(userName);
	if (!user || user.password !== password) return fail(res, '账号或密码错误');
	console.log('[登录]', userName, '(role=' + user.role + ')');
	const token = sign(user);
	ok(res, { token, userName: user.userName, role: user.role }, '登录成功');
});

// 注册（注册出来的默认为学生账号 common）
router.post('/signUp', (req, res) => {
	const { userName, password, nickName, phone, email } = req.body || {};
	if (!userName || !password) return fail(res, '请输入账号和密码');
	if (String(userName).length < 3 || String(userName).length > 20) return fail(res, '账号需 3-20 个字符');
	if (String(password).length < 6) return fail(res, '密码至少 6 位');
	const exist = db.prepare('SELECT id FROM users WHERE userName = ?').get(userName);
	if (exist) return fail(res, '该账号已被注册');
	const info = db
		.prepare('INSERT INTO users (userName,password,nickName,role,photo,phone,wechat,email,school,major) VALUES (?,?,?,?,?,?,?,?,?,?)')
		.run(userName, password, nickName || userName, 'common', '', phone || '', '', email || '', '', '');
	console.log('[注册] 新用户:', userName, '(id=' + info.lastInsertRowid + ', role=common)');
	ok(res, { id: info.lastInsertRowid }, '注册成功');
});

// 退出登录
router.post('/signOut', (req, res) => ok(res, null, '已退出'));

// 当前用户信息
router.get('/info', auth, (req, res) => {
	const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
	if (!user) return fail(res, '用户不存在');
	ok(res, {
		userName: user.userName,
		nickName: user.nickName,
		photo: user.photo || '',
		phone: user.phone || '',
		wechat: user.wechat || '',
		email: user.email || '',
		school: user.school || '',
		major: user.major || '',
		time: Date.now(),
		roles: [user.role],
		authBtnList: user.role === 'admin' ? ['btn.add', 'btn.del', 'btn.edit', 'btn.link'] : ['btn.add', 'btn.link'],
	});
});

// 更新个人信息
router.put('/profile', auth, (req, res) => {
	const { nickName, phone, wechat, email, school, major } = req.body || {};
	db.prepare('UPDATE users SET nickName=?, phone=?, wechat=?, email=?, school=?, major=? WHERE id=?').run(
		nickName || '', phone || '', wechat || '', email || '', school || '', major || '', req.user.id
	);
	ok(res, null, '更新成功');
});

module.exports = router;
