import request from '/@/utils/request';

/**
 * 外包项目接口
 */
export function useProjectApi() {
	return {
		// 种类字典
		getServiceType: () => {
			return request({ url: '/project/serviceType', method: 'get' });
		},
		// 学生端：项目列表（serviceType / level / priceRange / sort / keyword / pageNum / pageSize）
		getList: (params: object) => {
			return request({ url: '/project/list', method: 'get', params });
		},
		// 项目详情
		getDetail: (id: number | string) => {
			return request({ url: `/project/detail/${id}`, method: 'get' });
		},
		// 管理员：我发布的项目
		getMine: () => {
			return request({ url: '/project/mine', method: 'get' });
		},
		// 管理员：新增
		add: (data: object) => {
			return request({ url: '/project', method: 'post', data });
		},
		// 管理员：修改
		update: (id: number | string, data: object) => {
			return request({ url: `/project/${id}`, method: 'put', data });
		},
		// 管理员：删除
		remove: (id: number | string) => {
			return request({ url: `/project/${id}`, method: 'delete' });
		},
	};
}
