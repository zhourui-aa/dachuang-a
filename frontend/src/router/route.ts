import { RouteRecordRaw } from 'vue-router';

declare module 'vue-router' {
	interface RouteMeta {
		title?: string;
		isLink?: string;
		isHide?: boolean;
		isKeepAlive?: boolean;
		isAffix?: boolean;
		isIframe?: boolean;
		roles?: string[];
		icon?: string;
		serviceType?: string;
	}
}

/**
 * 定义动态路由
 * 前端添加路由，请在顶级节点的 `children 数组` 里添加
 * @description 未开启 isRequestRoutes 为 true 时使用（前端控制路由），开启时第一个顶级 children 的路由将被替换成接口请求回来的路由数据
 * @description 各字段定义请参考 RouteMeta 类型声明
 * @returns 返回路由菜单数据
 */
export const dynamicRoutes: Array<RouteRecordRaw> = [
	{
		path: '/',
		name: '/',
		component: () => import('/@/layout/index.vue'),
		redirect: '/home',
		meta: {
			isKeepAlive: true,
			title:""
		},
		children: [
			{
				path: '/home',
				name: 'home',
				component: () => import('/@/views/business/home/index.vue'),
				meta: {
					title: 'message.router.home',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: true,
					isIframe: false,
					roles: ['admin', 'common'],
					icon: 'iconfont icon-shouye',
				},
			},
			{
				path: '/system',
				name: 'system',
				component: () => import('/@/layout/routerView/parent.vue'),
				redirect: '/system/role',
				meta: {
					title: 'message.router.system',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['admin'],
					icon: 'iconfont icon-xitongshezhi',
				},
				children: [
					{
						path: '/system/role',
						name: 'systemRole',
						component: () => import('/@/views/business/system/role/index.vue'),
						meta: {
							title: 'message.router.systemRole',
							isLink: '',
							isHide: false,
							isKeepAlive: true,
							isAffix: false,
							isIframe: false,
							roles: ['admin'],
							icon: 'ele-ColdDrink',
						},
					},
					{
						path: '/system/dept',
						name: 'systemDept',
						component: () => import('/@/views/business/system/dept/index.vue'),
						meta: {
							title: 'message.router.systemDept',
							isLink: '',
							isHide: false,
							isKeepAlive: true,
							isAffix: false,
							isIframe: false,
							roles: ['admin'],
							icon: 'ele-OfficeBuilding',
						},
					},
				],
			},
			{
				path: '/pages',
				name: 'pagesIndex',
				component: () => import('/@/layout/routerView/parent.vue'),
				redirect: '/pages/app',
				meta: {
					title: 'message.router.pagesIndex',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['common'],
					icon: 'iconfont icon-fuzhiyemian',
				},
				children: [
					{
						path: '/pages/filtering/details',
						name: 'pagesFilteringDetails',
						component: () => import('/@/views/business/marketplace/details.vue'),
						meta: {
							title: 'message.router.pagesFilteringDetails',
							isLink: '',
							isHide: true,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-Sunny',
						},
					},
					{
						path: '/pages/filtering/details1',
						name: 'pagesFilteringDetails1',
						component: () => import('/@/views/business/marketplace/details1.vue'),
						meta: {
							title: 'message.router.pagesFilteringDetails1',
							isLink: '',
							isHide: true,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-Sunny',
						},
					},
					{
						path: '/pages/app',
						name: 'pagesApp',
						component: () => import('/@/views/business/marketplace/index.vue'),
						meta: {
							title: 'message.router.pagesApp',
							isLink: '',
							isHide: false,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-Iphone',
							serviceType: 'APP开发',
						},
					},
					{
						path: '/pages/website',
						name: 'pagesWebsite',
						component: () => import('/@/views/business/marketplace/index.vue'),
						meta: {
							title: 'message.router.pagesWebsite',
							isLink: '',
							isHide: false,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-Monitor',
							serviceType: '网站建设',
						},
					},
					{
						path: '/pages/miniprogram',
						name: 'pagesMini',
						component: () => import('/@/views/business/marketplace/index.vue'),
						meta: {
							title: 'message.router.pagesMini',
							isLink: '',
							isHide: false,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-Cellphone',
							serviceType: '小程序开发',
						},
					},
					{
						path: '/pages/ui',
						name: 'pagesUi',
						component: () => import('/@/views/business/marketplace/index.vue'),
						meta: {
							title: 'message.router.pagesUi',
							isLink: '',
							isHide: false,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-Brush',
							serviceType: 'UI/UX设计',
						},
					},
					{
						path: '/pages/data',
						name: 'pagesData',
						component: () => import('/@/views/business/marketplace/index.vue'),
						meta: {
							title: 'message.router.pagesData',
							isLink: '',
							isHide: false,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-DataLine',
							serviceType: '数据可视化大屏',
						},
					},
					{
						path: '/pages/game',
						name: 'pagesGame',
						component: () => import('/@/views/business/marketplace/index.vue'),
						meta: {
							title: 'message.router.pagesGame',
							isLink: '',
							isHide: false,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-VideoPlay',
							serviceType: '游戏开发',
						},
					},
					{
						path: '/pages/ai',
						name: 'pagesAi',
						component: () => import('/@/views/business/marketplace/index.vue'),
						meta: {
							title: 'message.router.pagesAi',
							isLink: '',
							isHide: false,
							isKeepAlive: false,
							isAffix: false,
							isIframe: false,
							roles: ['common'],
							icon: 'ele-Cpu',
							serviceType: 'AI/算法',
						},
					},
				],
			},
			{
				path: '/myProject',
				name: 'myProject',
				component: () => import('/@/views/business/myProject/index.vue'),
				meta: {
					title: 'message.router.myProject',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['common'],
					icon: 'ele-Tickets',
				},
			},
			{
				path: '/ai',
				name: 'ability',
				component: () => import('/@/views/business/ai/index.vue'),
				meta: {
					title: 'message.router.ability',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['common'],
					icon: 'ele-MagicStick',
				},
			},
			{
				path: '/project',
				name: 'projectManage',
				component: () => import('/@/views/business/project/index.vue'),
				meta: {
					title: 'message.router.projectManage',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['admin'],
					icon: 'ele-Suitcase',
				},
			},
			{
				path: '/audit',
				name: 'auditManage',
				component: () => import('/@/views/business/audit/index.vue'),
				meta: {
					title: 'message.router.auditManage',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['admin'],
					icon: 'ele-DocumentChecked',
				},
			},
			{
				path: '/awarded',
				name: 'awardedManage',
				component: () => import('/@/views/business/awarded/index.vue'),
				meta: {
					title: 'message.router.awardedManage',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['admin'],
					icon: 'ele-Finished',
				},
			},
			{
				path: '/personal',
				name: 'personal',
				component: () => import('/@/views/business/personal/index.vue'),
				meta: {
					title: 'message.router.personal',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['admin', 'common'],
					icon: 'iconfont icon-gerenzhongxin',
				},
			},
			{
				path: '/link',
				name: 'layoutLinkView',
				component: () => import('/@/views/common/link/index.vue'),
				meta: {
					title: 'message.router.layoutLinkView',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['admin', 'common'],
					icon: 'iconfont icon-caozuo-wailian',
				},
			},
			{
				path: '/pageSetting',
				name: 'pageSetting',
				component: () => import('/@/views/common/pageSetting/index.vue'),
				meta: {
					title: 'message.router.pageSetting',
					isLink: '',
					isHide: false,
					isKeepAlive: true,
					isAffix: false,
					isIframe: false,
					roles: ['admin', 'common'],
					icon: 'ele-Brush',
				},
			},
		],
	},
];

/**
 * 定义404、401界面
 * @link 参考：https://next.router.vuejs.org/zh/guide/essentials/history-mode.html#netlify
 */
export const notFoundAndNoPower = [
	{
		path: '/:path(.*)*',
		name: 'notFound',
		component: () => import('/@/views/common/error/404.vue'),
		meta: {
			title: 'message.staticRoutes.notFound',
			isHide: true,
		},
	},
	{
		path: '/401',
		name: 'noPower',
		component: () => import('/@/views/common/error/401.vue'),
		meta: {
			title: 'message.staticRoutes.noPower',
			isHide: true,
		},
	},
];

/**
 * 定义静态路由（默认路由）
 * 此路由不要动，前端添加路由的话，请在 `dynamicRoutes 数组` 中添加
 * @description 前端控制直接改 dynamicRoutes 中的路由，后端控制不需要修改，请求接口路由数据时，会覆盖 dynamicRoutes 第一个顶级 children 的内容（全屏，不包含 layout 中的路由出口）
 * @returns 返回路由菜单数据
 */
export const staticRoutes: Array<RouteRecordRaw> = [
	{
		path: '/login',
		name: 'login',
		component: () => import('/@/views/common/login/index.vue'),
		meta: {
			title: '登录',
		},
	},
];
