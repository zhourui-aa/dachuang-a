import request from '/@/utils/request';

/**
 * 智能能力分析接口
 */
export function useAiApi() {
	return {
		// 是否已配置大模型
		status: () => {
			return request({ url: '/ai/status', method: 'get' });
		},
		// 一问一答
		chat: (messages: object[]) => {
			return request({ url: '/ai/chat', method: 'post', data: { messages } });
		},
		// 生成综合能力报告
		report: (messages: object[]) => {
			return request({ url: '/ai/report', method: 'post', data: { messages } });
		},
		// 最新一份能力报告
		getLatestReport: () => {
			return request({ url: '/ai/report/latest', method: 'get' });
		},
		// 历史报告列表
		getReports: () => {
			return request({ url: '/ai/reports', method: 'get' });
		},
		// 管理员：查看指定学生的最新报告（审核时参考）
		getUserReport: (userName: string) => {
			return request({ url: `/ai/report/user/${userName}`, method: 'get' });
		},
	};
}
