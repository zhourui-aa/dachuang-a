const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const { db } = require('../db');
const { ok, fail } = require('../utils');
const { auth, adminOnly } = require('../auth');

// 大模型配置（来自 .env）
const API_KEY = process.env.DEEPSEEK_API_KEY || '';
const BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

// 读取指令文档
function loadPrompt() {
	try {
		return fs.readFileSync(path.join(__dirname, '..', 'prompts', 'ability.md'), 'utf-8');
	} catch (e) {
		return '你是一位 IT 能力评估面试官，请通过一问一答评估学生综合能力，最后给出 JSON 评分报告。';
	}
}

// 读取学生真实数据，拼成上下文
function buildStudentContext(userName) {
	const user = db.prepare('SELECT * FROM users WHERE userName = ?').get(userName) || {};
	const applies = db
		.prepare('SELECT a.*, p.type AS type, p.level AS level FROM applies a LEFT JOIN projects p ON p.id = a.projectId WHERE a.studentId = ?')
		.all(userName);
	const done = applies.filter((a) => a.status === 'completed').length;
	const approved = applies.filter((a) => a.status === 'approved' || a.status === 'completed').length;
	const types = [...new Set(applies.map((a) => a.type).filter(Boolean))];
	return [
		'## 学生档案（来自平台真实数据）',
		`- 昵称：${user.nickName || user.userName}`,
		`- 学校/专业：${user.school || '未填写'} / ${user.major || '未填写'}`,
		`- 平台申请总数：${applies.length}，已通过：${approved}，已完成：${done}`,
		`- 涉及项目类型：${types.length ? types.join('、') : '暂无'}`,
		applies.length
			? '接单记录：\n' + applies.map((a) => `  · ${a.projectTitle}（${a.type || '-'} / ${a.level || '-'} / ${a.status}）`).join('\n')
			: '接单记录：暂无',
		'（请在提问和评分时结合以上真实数据）',
	].join('\n');
}

// 调用 DeepSeek（OpenAI 兼容格式）
async function callDeepSeek(messages, opts = {}) {
	const body = {
		model: MODEL,
		messages,
		temperature: opts.temperature === undefined ? 0.7 : opts.temperature,
	};
	if (opts.json) body.response_format = { type: 'json_object' };
	const res = await fetch(`${BASE_URL}/chat/completions`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
		body: JSON.stringify(body),
	});
	if (!res.ok) {
		const t = await res.text();
		throw new Error(`大模型接口错误(${res.status})：${t.slice(0, 200)}`);
	}
	const data = await res.json();
	return data.choices?.[0]?.message?.content || '';
}

// 是否已配置 Key
router.get('/status', auth, (req, res) => ok(res, { enabled: !!API_KEY, model: MODEL }));

// 保存报告到数据库
function saveReport(userName, data) {
	try {
		db.prepare('INSERT INTO ability_reports (userName, total, data, createTime) VALUES (?,?,?,?)').run(
			userName,
			Number(data.total) || 0,
			JSON.stringify(data),
			new Date().toLocaleString()
		);
	} catch (e) {
		/* 忽略保存失败 */
	}
}

// 获取当前用户最新的一份能力报告
router.get('/report/latest', auth, (req, res) => {
	const row = db.prepare('SELECT * FROM ability_reports WHERE userName = ? ORDER BY id DESC LIMIT 1').get(req.user.userName);
	if (!row) return ok(res, null);
	let data = {};
	try {
		data = JSON.parse(row.data);
	} catch (e) {
		data = {};
	}
	ok(res, { ...data, id: row.id, createTime: row.createTime });
});

// 历史报告列表（按时间正序，可看分数变化）
router.get('/reports', auth, (req, res) => {
	const rows = db.prepare('SELECT id, total, createTime FROM ability_reports WHERE userName = ? ORDER BY id ASC').all(req.user.userName);
	ok(res, rows);
});

// 管理员：查看指定学生的最新能力报告（用于审核时参考）
router.get('/report/user/:userName', auth, adminOnly, (req, res) => {
	const row = db.prepare('SELECT * FROM ability_reports WHERE userName = ? ORDER BY id DESC LIMIT 1').get(req.params.userName);
	if (!row) return ok(res, null);
	let data = {};
	try {
		data = JSON.parse(row.data);
	} catch (e) {
		data = {};
	}
	ok(res, { ...data, id: row.id, createTime: row.createTime });
});

// 一问一答
router.post('/chat', auth, async (req, res) => {
	const { messages = [] } = req.body || {};
	if (!API_KEY) return fail(res, '后端未配置大模型 Key（.env 的 DEEPSEEK_API_KEY）');
	const system = loadPrompt() + '\n\n' + buildStudentContext(req.user.userName);
	try {
		const reply = await callDeepSeek([{ role: 'system', content: system }, ...messages]);
		ok(res, { reply });
	} catch (e) {
		fail(res, e.message);
	}
});

// 生成综合能力报告
router.post('/report', auth, async (req, res) => {
	const { messages = [] } = req.body || {};
	const context = buildStudentContext(req.user.userName);
	const system = loadPrompt() + '\n\n' + context;
	// 无 Key：规则版降级，保证演示不挂
	if (!API_KEY) {
		const data = ruleBasedReport(req.user.userName);
		saveReport(req.user.userName, data);
		return ok(res, data);
	}
	const finalMessages = [
		{ role: 'system', content: system },
		...messages,
		{ role: 'user', content: '现在请根据以上全部对话和学生档案，输出综合能力评分报告（只输出 JSON）。' },
	];
	try {
		const content = await callDeepSeek(finalMessages, { temperature: 0.3, json: true });
		let data;
		try {
			data = JSON.parse(content);
		} catch (e) {
			// 兜底：尝试截取第一个 { 到最后一个 }
			const s = content.indexOf('{');
			const e2 = content.lastIndexOf('}');
			data = s > -1 && e2 > -1 ? JSON.parse(content.slice(s, e2 + 1)) : { raw: content };
		}
		saveReport(req.user.userName, data);
		ok(res, data);
	} catch (e) {
		fail(res, e.message);
	}
});

// 规则版报告（无 Key 时降级）
function ruleBasedReport(userName) {
	const applies = db.prepare('SELECT a.*, p.type AS type FROM applies a LEFT JOIN projects p ON p.id = a.projectId WHERE a.studentId = ?').all(userName);
	const done = applies.filter((a) => a.status === 'completed').length;
	const types = [...new Set(applies.map((a) => a.type).filter(Boolean))];
	const base = 50;
	const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
	const tech = clamp(base + types.length * 6);
	const proj = clamp(base + done * 10);
	const comm = clamp(base + 10);
	const learn = clamp(base + types.length * 5);
	const solve = clamp(base + done * 8);
	const dims = [
		{ name: '技术能力', score: tech, comment: `涉及 ${types.length} 种项目类型` },
		{ name: '项目经验', score: proj, comment: `完成 ${done} 个项目` },
		{ name: '沟通表达', score: comm, comment: '（规则版估算）' },
		{ name: '学习能力', score: learn, comment: `跨 ${types.length} 个技术方向的实践` },
		{ name: '问题解决', score: solve, comment: '（规则版估算）' },
	];
	const total = Math.round(dims.reduce((s, d) => s + d.score, 0) / dims.length);
	return {
		total,
		level: total >= 85 ? '优秀' : total >= 70 ? '良好' : total >= 60 ? '合格' : '待提升',
		techStack: [{ category: '项目类型', items: types.length ? types : ['暂无'] }],
		projects: [],
		dimensions: dims,
		highlights: [`完成 ${done} 个项目`, `涉及 ${types.length} 种项目类型`, '（当前为规则版分析）'],
		fallback: true,
	};
}

module.exports = router;
