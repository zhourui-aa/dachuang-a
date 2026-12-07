import request from '/@/utils/request';

/**
 * 用户信息接口
 * @method getUserInfo 获取当前登录用户信息
 */
export function useUserApi() {
	return {
		getUserInfo: () => {
			return request({
				url: '/user/info',
				method: 'get',
			});
		},
		// 更新个人信息
		updateProfile: (data: object) => {
			return request({
				url: '/user/profile',
				method: 'put',
				data,
			});
		},
	};
}
