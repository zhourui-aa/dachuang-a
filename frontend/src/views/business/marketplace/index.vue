<template>
	<div class="filtering layout-pd">
		<el-card
			shadow="hover"
			class="filtering-list br-top-no"
			v-loading="state.tableData.loading"
			element-loading-text="加载中..."
			element-loading-background="rgba(255, 255, 255, 0.1)"
			:class="{ 'min-h-360': state.tableData.data.length <= 0 }"
		>
			<!-- 顶部筛选：服务类型 / 排序方式 -->
			<div class="filtering-select-bar">
				<div class="filtering-select-item">
					<span class="filtering-select-label">服务类型</span>
					<el-select v-model="state.serviceType" placeholder="全部类型" clearable size="default" class="filtering-select" @change="onSearch">
						<el-option v-for="item in serviceTypeList" :key="item" :label="item" :value="item" />
					</el-select>
				</div>
				<div class="filtering-select-item">
					<span class="filtering-select-label">排序方式</span>
					<el-select v-model="state.sortType" placeholder="请选择" size="default" class="filtering-select" @change="onSearch">
						<el-option v-for="item in sortList" :key="item" :label="item" :value="item" />
					</el-select>
				</div>
				<div class="filtering-select-item filtering-select-total">
					共 <span class="filtering-select-num">{{ state.tableData.total }}</span> 个项目
				</div>
			</div>
			<div v-for="(val, key) in state.filtering" :key="key" ref="dlRefs" class="filtering-list-flex">
				<div class="filtering-list-title">{{ val.title }}</div>
				<div class="filtering-list-item" :style="{ height: val.isMore ? 'auto' : '50px' }">
					<span class="span" :class="v.active ? 'dd-active' : ''" v-for="(v, k) in val.children" :key="k" @click="onSelItem(val, v)">
						{{ v.label }}
					</span>
					<div class="dd-more" v-if="val.isShowMore" @click="val.isMore = !val.isMore">
						<span>{{ val.isMore ? '收起' : '展开' }}</span>
						<i :class="val.isMore ? 'el-icon-arrow-down' : 'el-icon-arrow-right'"></i>
					</div>
				</div>
			</div>
			<div class="flex-warp mt15 mb15" v-if="state.tableData.data.length > 0">
				<el-row :gutter="15">
					<el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4" class="mb15" v-for="(v, k) in state.tableData.data" :key="k" @click="onTableItemClick(v)">
						<div class="flex-warp-item">
							<div class="flex-warp-item-box">
								<div class="item-img">
									<img :src="v.img" />
								</div>
								<div class="item-txt">
									<div class="item-txt-title">{{ v.title }}</div>
									<div class="item-txt-other">
										<div style="width: 100%">
											<div class="item-txt-msg mb10">
												<span>{{ v.type }}</span>
												<span class="ml10">工期 {{ v.cycle }} 天</span>
											</div>
											<div class="item-txt-msg item-txt-price">
												<span class="font-price">
													<span>￥</span>
													<span class="font">{{ v.price }}</span>
												</span>
												<span>月销{{ v.monSales }}笔</span>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</el-col>
				</el-row>
			</div>
			<div v-else class="filtering-no-data">
				<div class="no-data-box">
					<i class="el-icon-search"></i>
					<div class="no-txt">暂无数据</div>
				</div>
			</div>
			<template v-if="state.tableData.data.length > 0">
				<el-pagination
					style="text-align: right"
					background
					@size-change="onHandleSizeChange"
					@current-change="onHandleCurrentChange"
					:page-sizes="[10, 20, 30]"
					:current-page="state.tableData.param.pageNum"
					:page-size="state.tableData.param.pageSize"
					layout="total, sizes, prev, pager, next, jumper"
					:total="state.tableData.total"
				>
				</el-pagination>
			</template>
		</el-card>
	</div>
</template>

<script setup lang="ts" name="pagesFiltering">
import { ref, reactive, onMounted, onActivated, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { filtering, serviceTypeList, sortList } from './mock';
import { useProjectApi } from '/@/api/project';

// 定义变量内容
const dlRefs = ref<RefType[]>([]);
const route = useRoute();
const router = useRouter();
const { getList } = useProjectApi();
const state = reactive({
	filtering,
	serviceType: '',
	sortType: '综合排序',
	tableData: {
		data: [] as FilterListType[],
		total: 0,
		loading: false,
		param: {
			pageNum: 1,
			pageSize: 10,
		},
	},
});

// 根据菜单（路由）预设服务类型：「外包服务」下每个分类菜单会自动套用对应类型
const applyRouteServiceType = () => {
	if (route.meta.serviceType === undefined) return;
	state.serviceType = route.meta.serviceType || '';
	state.tableData.param.pageNum = 1;
	onSearch();
};

// 页面加载时
onMounted(() => {
	initBtnToggle();
	applyRouteServiceType();
	window.onresize = () => {
		initBtnToggle();
	};
});
// keep-alive 激活时（切回该分类）重新套用
onActivated(() => {
	applyRouteServiceType();
});
// 同一组件在多个分类菜单间切换时，监听路由变化重新套用
watch(
	() => route.path,
	() => {
		applyRouteServiceType();
	}
);
// 初始化 `收起、展开` 按钮
const initBtnToggle = () => {
	nextTick(() => {
		const els = dlRefs.value;
		els.map((v: any, k: number) => {
			v.scrollHeight < v.lastChild.scrollHeight ? (state.filtering[k].isShowMore = true) : (state.filtering[k].isShowMore = false);
		});
	});
};
// 点击标签后重新查询
const onSelItem = (val: FilteringRowType, v: FilteringChilType) => {
	val.children.map((chil: FilteringChilType) => (chil.active = false));
	v.active = true;
	state.tableData.param.pageNum = 1;
	onSearch();
};
// 读取某组标签当前选中的值（“全部”不算）
const getActiveLabel = (title: string) => {
	const group = state.filtering.find((g) => g.title === title);
	const active = group?.children.find((c) => c.active && c.label !== '全部');
	return active ? active.label : '';
};
// 查询列表（后端负责筛选 / 排序 / 分页）
const onSearch = async () => {
	state.tableData.loading = true;
	try {
		const res: any = await getList({
			serviceType: state.serviceType || undefined,
			level: getActiveLabel('技术等级') || undefined,
			priceRange: getActiveLabel('价格') || undefined,
			sort: state.sortType || undefined,
			pageNum: state.tableData.param.pageNum,
			pageSize: state.tableData.param.pageSize,
		});
		state.tableData.data = res.data?.list || [];
		state.tableData.total = res.data?.total || 0;
	} finally {
		state.tableData.loading = false;
	}
};
// 当前列表项点击：统一进入项目详情页
const onTableItemClick = (v: FilterListType) => {
	router.push({
		path: '/pages/filtering/details',
		query: { id: v.id },
	});
};
// 分页：改变每页条数
const onHandleSizeChange = (val: number) => {
	state.tableData.param.pageSize = val;
	state.tableData.param.pageNum = 1;
	onSearch();
};
// 分页：切换页码
const onHandleCurrentChange = (val: number) => {
	state.tableData.param.pageNum = val;
	onSearch();
};
</script>

<style scoped lang="scss">
.filtering {
	.filtering-select-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 20px;
		padding: 15px;
		border-bottom: 1px solid var(--next-border-color-light);
		.filtering-select-item {
			display: flex;
			align-items: center;
		}
		.filtering-select-label {
			color: #909399;
			font-weight: 700;
			margin-right: 8px;
		}
		.filtering-select {
			width: 180px;
		}
		.filtering-select-total {
			color: #909399;
			margin-left: auto;
		}
		.filtering-select-num {
			color: var(--el-color-primary);
			font-weight: 700;
		}
	}
	.filtering-list {
		overflow: hidden;
		border-bottom: none !important;
		.filtering-list-flex {
			&:last-of-type {
				.filtering-list-item {
					border-bottom: none !important;
				}
			}
			.filtering-list-title {
				float: left;
				width: 64px;
				font-weight: 700;
				position: relative;
				color: #909399;
				margin: 15px 0;
				&:after {
					content: '';
					position: absolute;
					border: 1px solid #909399;
					border-width: 0 1px 1px 0;
					width: 4px;
					height: 4px;
					transform: rotate(-45deg) translateY(-50%);
					right: 10px;
					top: 50%;
				}
			}
			.filtering-list-item {
				border-bottom: 1px dotted var(--next-border-color-light);
				margin-left: 64px;
				overflow: hidden;
				position: relative;
				.span {
					color: #8d8d91;
					font-size: 14px;
					float: left;
					padding: 0 15px;
					margin: 15px 0;
					&:hover {
						color: var(--el-color-primary);
						cursor: pointer;
					}
				}
				.dd-active {
					color: var(--el-color-primary);
				}
				.dd-more {
					font-size: 12px;
					position: absolute;
					right: 0;
					top: 16px;
					color: #a5a5a5;
					&:hover {
						cursor: pointer;
						color: #8d8d91;
					}
				}
			}
		}
	}
	.br-top-no {
		border-top: none;
		.flex-warp {
			display: flex;
			flex-wrap: wrap;
			align-content: flex-start;
			margin: 0 -5px;
			.flex-warp-item {
				padding: 5px;
				width: 100%;
				height: 360px;
				.flex-warp-item-box {
					border: 1px solid var(--next-border-color-light);
					width: 100%;
					height: 100%;
					border-radius: 2px;
					display: flex;
					flex-direction: column;
					transition: all 0.3s ease;
					&:hover {
						cursor: pointer;
						border: 1px solid var(--el-color-primary);
						transition: all 0.3s ease;
						box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.03);
						.item-txt-title {
							color: var(--el-color-primary) !important;
							transition: all 0.3s ease;
						}
						.item-img {
							img {
								transition: all 0.3s ease;
								transform: translateZ(0) scale(1.05);
							}
						}
					}
					.item-img {
						width: 100%;
						height: 215px;
						overflow: hidden;
						img {
							transition: all 0.3s ease;
							width: 100%;
							height: 100%;
						}
					}
					.item-txt {
						flex: 1;
						padding: 15px;
						display: flex;
						flex-direction: column;
						overflow: hidden;
						.item-txt-title {
							text-overflow: ellipsis;
							overflow: hidden;
							-webkit-line-clamp: 2;
							-webkit-box-orient: vertical;
							display: -webkit-box;
							color: #666666;
							transition: all 0.3s ease;
							&:hover {
								color: var(--el-color-primary);
								text-decoration: underline;
								transition: all 0.3s ease;
							}
						}
						.item-txt-other {
							flex: 1;
							align-items: flex-end;
							display: flex;
							.item-txt-msg {
								font-size: 12px;
								color: #8d8d91;
							}
							.item-txt-price {
								display: flex;
								justify-content: space-between;
								align-items: center;
								.font-price {
									color: #ff5000;
									.font {
										font-size: 22px;
									}
								}
							}
						}
					}
				}
			}
		}
		:deep(.el-card__body) {
			height: 100%;
			.filtering-no-data {
				display: flex;
				height: 100%;
				.no-data-box {
					color: #cccccc;
					margin: auto;
					i {
						font-size: 70px;
					}
					.no-txt {
						font-size: 14px;
						text-align: center;
						margin-top: 15px;
					}
				}
			}
		}
	}
	.min-h-360 {
		height: 360px;
	}
}
</style>
