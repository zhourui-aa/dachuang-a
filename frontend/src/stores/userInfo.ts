import { defineStore } from 'pinia';
import { Session } from '/@/utils/storage';
import { useUserApi } from '/@/api/user';

/**
 * 用户信息
 * @methods setUserInfos 设置用户信息
 */
export const useUserInfo = defineStore('userInfo', {
	state: (): UserInfosState => ({
		userInfos: {
			userName: '',
			photo: '',
			time: 0,
			roles: [],
			authBtnList: [],
		},
	}),
	actions: {
		async setUserInfos() {
			// 优先读取浏览器缓存
			if (Session.get('userInfo')) {
				this.userInfos = Session.get('userInfo');
			} else {
				const userInfos: any = await this.getApiUserInfo();
				this.userInfos = userInfos;
			}
		},
		// 从后端接口获取当前用户信息
		async getApiUserInfo() {
			const res: any = await useUserApi().getUserInfo();
			const data = res.data || {};
			const userInfos = {
				userName: data.userName,
				nickName: data.nickName,
				photo: data.photo,
				time: data.time,
				roles: data.roles,
				authBtnList: data.authBtnList,
				phone: data.phone,
				wechat: data.wechat,
				email: data.email,
				school: data.school,
				major: data.major,
			};
			// 缓存到浏览器
			Session.set('userInfo', userInfos);
			return userInfos;
		},
	},
});
