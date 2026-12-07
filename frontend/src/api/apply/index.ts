import request from '/@/utils/request';

/**
 * 接单/报名申请接口
 */
export function useApplyApi() {
	return {
		// 学生：提交申请
		add: (data: object) => {
			return request({ url: '/apply', method: 'post', data });
		},
		// 学生：我的申请
		getMine: () => {
			return request({ url: '/apply/mine', method: 'get' });
		},
		// 学生：撤销申请
		remove: (id: number | string) => {
			return request({ url: `/apply/${id}`, method: 'delete' });
		},
		// 管理员：收到的申请
		getList: (params?: object) => {
			return request({ url: '/apply/list', method: 'get', params });
		},
		// 管理员：接出项目
		getAwarded: (params?: object) => {
			return request({ url: '/apply/awarded', method: 'get', params });
		},
		// 管理员：审核（通过/拒绝 + 理由）
		updateStatus: (id: number | string, data: object) => {
			return request({ url: `/apply/${id}/status`, method: 'put', data });
		},
		// 管理员：确定完成
		complete: (id: number | string) => {
			return request({ url: `/apply/${id}/complete`, method: 'put' });
		},
	};
}
