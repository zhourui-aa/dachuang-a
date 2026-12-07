const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

// 数据目录与数据库文件（本地 SQLite）
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'gdcit.db'));

// 建表
db.exec(`
CREATE TABLE IF NOT EXISTS users (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	userName TEXT UNIQUE NOT NULL,
	password TEXT NOT NULL,
	nickName TEXT,
	role TEXT NOT NULL DEFAULT 'common',
	photo TEXT,
	phone TEXT,
	wechat TEXT,
	email TEXT,
	school TEXT,
	major TEXT
);
CREATE TABLE IF NOT EXISTS projects (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	title TEXT NOT NULL,
	type TEXT,
	level TEXT,
	cycle INTEGER,
	price INTEGER,
	desc TEXT,
	status INTEGER DEFAULT 1,
	ownerId TEXT,
	ownerName TEXT,
	companyName TEXT,
	contactName TEXT,
	contactPhone TEXT,
	contactWechat TEXT,
	address TEXT,
	img TEXT,
	createTime TEXT
);
CREATE TABLE IF NOT EXISTS applies (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	projectId INTEGER,
	projectTitle TEXT,
	studentId TEXT,
	studentName TEXT,
	studentPhone TEXT,
	studentWechat TEXT,
	studentEmail TEXT,
	studentSchool TEXT,
	studentMajor TEXT,
	remark TEXT,
	reason TEXT,
	status TEXT DEFAULT 'pending',
	createTime TEXT
);
CREATE TABLE IF NOT EXISTS ability_reports (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	userName TEXT,
	total INTEGER,
	data TEXT,
	createTime TEXT
);
`);

// 外包服务种类（固定 16 种）
const serviceTypeList = [
	'APP开发', '网站建设', '小程序开发', '微信公众号', 'H5开发', '电商商城', '管理系统', '数据可视化大屏',
	'UI/UX设计', '嵌入式/硬件', '游戏开发', 'AI/算法', '爬虫/数据采集', '运维部署', '软件测试', '技术支持',
];

// 发布方（公司/联系人）假数据池
// 兼容旧库：补充 img 列（旧数据库没有这一列）
const projectCols = db.prepare('PRAGMA table_info(projects)').all().map((c) => c.name);
if (!projectCols.includes('img')) db.exec('ALTER TABLE projects ADD COLUMN img TEXT');

// 项目配图池
const imgPool = [
	'https://jdyimg.zbjimg.com/zbj/jdy/2023/03/17/05.jpg/origine/1bde1cb6-bea7-4cee-afe5-255a1a538e97',
	'https://homesitetask.zbjimg.com/homesite/task/2021/08/04/%E6%9C%8D%E5%8A%A1%E8%AF%A6%E6%83%85%E8%BD%AE%E6%92%AD5.png/origine/d4b83265-5e18-4469-b881-4dd341c47842',
	'https://homesitetask.zbjimg.com/homesite/task/2021/09/12/0%E6%80%BB.gif/origine/4cd745a4-3485-499a-bbdd-e8b9f167f7dd',
	'https://homesitetask.zbjimg.com/homesite/task/2022/03/18/2.png/origine/a1a89a80-e534-4682-9eb5-26b06cde8b0b',
	'https://jdyimg.zbjimg.com/zbj/jdy/2023/02/23/%E9%A6%96%E5%9B%BE720X450.jpg/origine/ddf42ce5-4ebe-4522-97e6-88b1de7571ef',
	'https://jdyimg.zbjimg.com/zbj/jdy/2022/12/06/0.png/origine/e354d4ce-6745-472d-ba2b-d1cbd0215c55',
];

const companyPool = [
	{ companyName: '星辰数字科技有限公司', contactName: '张伟', contactPhone: '138-0000-1111', contactWechat: 'xingchen_hr', address: '北京市海淀区中关村大街 1 号' },
	{ companyName: '云图软件股份有限公司', contactName: '李娜', contactPhone: '139-0000-2222', contactWechat: 'yuntu_tech', address: '上海市浦东新区张江高科技园区 88 号' },
	{ companyName: '深蓝智能科技有限公司', contactName: '王强', contactPhone: '137-0000-3333', contactWechat: 'shenlan_ai', address: '深圳市南山区科技园南区 6 栋' },
	{ companyName: '光年网络科技有限公司', contactName: '刘洋', contactPhone: '136-0000-4444', contactWechat: 'guangnian_net', address: '杭州市西湖区文三路 478 号' },
	{ companyName: '木石创意设计有限公司', contactName: '陈静', contactPhone: '135-0000-5555', contactWechat: 'mushi_design', address: '广州市天河区体育西路 103 号' },
	{ companyName: '极核数据服务有限公司', contactName: '赵磊', contactPhone: '134-0000-6666', contactWechat: 'jihe_data', address: '成都市高新区天府大道 966 号' },
];

// 21 个外包项目种子数据
const rawProjects = [
	{ title: '公司企业网站建设官网响应式营销型网站定制开发制作电商商城改版', type: '网站建设', level: 'P4', cycle: 15, price: 8800 },
	{ title: '电商网站建设网站后端开发Java开发PHP后台PC手机', type: '电商商城', level: 'P5', cycle: 30, price: 35000 },
	{ title: 'ue4/ue5/unity3d/u3d/vr/ar 开发', type: '游戏开发', level: 'P6', cycle: 60, price: 120000 },
	{ title: '数据大屏可视化科技智慧驾驶仓展示数据服务系统开发', type: '数据可视化大屏', level: 'P5', cycle: 20, price: 60000 },
	{ title: '企业网站电商网站模版建站网站ui界面设计h5开发', type: 'UI/UX设计', level: 'P4', cycle: 10, price: 15000 },
	{ title: '企业网站建设定制开发制作', type: '网站建设', level: 'P3', cycle: 7, price: 5000 },
	{ title: '社交/电商类 APP 开发（iOS + Android 双端）', type: 'APP开发', level: 'P4', cycle: 45, price: 45000 },
	{ title: '微信小程序商城开发（含后台管理）', type: '小程序开发', level: 'P3', cycle: 20, price: 12000 },
	{ title: '基于大模型的智能问答系统开发', type: 'AI/算法', level: 'P6', cycle: 90, price: 200000 },
	{ title: '高校实验室 / 课题组官方网站设计开发', type: '网站建设', level: 'P3', cycle: 10, price: 6000 },
	{ title: '校园二手交易平台 APP 开发', type: 'APP开发', level: 'P4', cycle: 40, price: 38000 },
	{ title: '校园外卖点餐小程序开发', type: '小程序开发', level: 'P3', cycle: 18, price: 9800 },
	{ title: '后台管理系统 UI 设计 + 设计规范', type: 'UI/UX设计', level: 'P4', cycle: 15, price: 12000 },
	{ title: '智慧校园数据可视化大屏开发', type: '数据可视化大屏', level: 'P5', cycle: 25, price: 55000 },
	{ title: '微信小游戏（2D 休闲）开发', type: '游戏开发', level: 'P4', cycle: 35, price: 30000 },
	{ title: '图像识别 / 目标检测模型开发', type: 'AI/算法', level: 'P5', cycle: 50, price: 88000 },
	{ title: '企业 OA / 进销存管理系统开发', type: '管理系统', level: 'P5', cycle: 60, price: 76000 },
	{ title: '微信公众号开发 + 会员积分系统', type: '微信公众号', level: 'P3', cycle: 20, price: 11000 },
	{ title: '医院预约挂号小程序开发', type: '小程序开发', level: 'P4', cycle: 25, price: 26000 },
	{ title: '多平台数据采集与清洗服务', type: '爬虫/数据采集', level: 'P4', cycle: 15, price: 9000 },
	{ title: '服务器部署 + CI/CD 自动化搭建', type: '运维部署', level: 'P3', cycle: 8, price: 5000 },
];

function seed() {
	// 账号：admin（管理员）、student（学生）
	if (db.prepare('SELECT COUNT(*) AS c FROM users').get().c === 0) {
		const ins = db.prepare(
			'INSERT INTO users (userName,password,nickName,role,photo,phone,wechat,email,school,major) VALUES (?,?,?,?,?,?,?,?,?,?)'
		);
		ins.run('admin', '123456', '管理员', 'admin', '', '13800000000', 'admin_wx', 'admin@gdcit.com', '', '');
		ins.run('student', '123456', '学生', 'common', '', '13900000000', 'student_wx', 'student@gdcit.com', '某某大学', '计算机科学与技术');
	}
	// 项目
	if (db.prepare('SELECT COUNT(*) AS c FROM projects').get().c === 0) {
		const ins = db.prepare(
			`INSERT INTO projects (title,type,level,cycle,price,desc,status,ownerId,ownerName,companyName,contactName,contactPhone,contactWechat,address,img,createTime)
			 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
		);
		rawProjects.forEach((p, i) => {
			const c = companyPool[i % companyPool.length];
			ins.run(p.title, p.type, p.level, p.cycle, p.price, '平台外包项目，等待接单', 1, 'admin', '管理员', c.companyName, c.contactName, c.contactPhone, c.contactWechat, c.address, imgPool[i % imgPool.length], new Date().toLocaleString());
		});
	}
	// 补齐缺失图片（兼容旧库 / 新增项目）
	db.prepare("SELECT id FROM projects WHERE img IS NULL OR img = ''").all().forEach((row) => {
		db.prepare('UPDATE projects SET img = ? WHERE id = ?').run(imgPool[(row.id - 1) % imgPool.length], row.id);
	});
}
seed();

module.exports = { db, serviceTypeList, companyPool, imgPool };
