<template>
	<div class="my-project layout-padding">
		<el-card shadow="hover" class="layout-padding-auto">
			<div class="my-project-stat mb15">
				<div class="stat-item">
					<div class="stat-num">{{ stats.pending }}</div>
					<div class="stat-label">待审核</div>
				</div>
				<div class="stat-item">
					<div class="stat-num stat-blue">{{ stats.approved }}</div>
					<div class="stat-label">进行中</div>
				</div>
				<div class="stat-item">
					<div class="stat-num stat-green">{{ stats.completed }}</div>
					<div class="stat-label">已完成</div>
				</div>
				<div class="stat-item">
					<div class="stat-num stat-red">{{ stats.rejected }}</div>
					<div class="stat-label">已拒绝</div>
				</div>
			</div>
			<div class="my-project-search mb15">
				<el-radio-group v-model="state.status" @change="onFilter">
					<el-radio-button label="">全部</el-radio-button>
					<el-radio-button label="pending">待审核</el-radio-button>
					<el-radio-button label="approved">进行中</el-radio-button>
					<el-radio-button label="completed">已完成</el-radio-button>
					<el-radio-button label="rejected">已拒绝</el-radio-button>
				</el-radio-group>
			</div>
			<el-table :data="state.tableData.data" v-loading="state.tableData.loading" style="width: 100%">
				<el-table-column type="expand">
					<template #default="scope">
						<el-descriptions :column="2" size="small" border class="my-project-expand">
							<el-descriptions-item label="项目描述" :span="2">{{ scope.row.desc || '暂无描述' }}</el-descriptions-item>
							<el-descriptions-item label="项目预算">￥{{ scope.row.price ?? '—' }}</el-descriptions-item>
							<el-descriptions-item label="预计工期">{{ scope.row.cycle ?? '—' }} 天</el-descriptions-item>
							<template v-if="scope.row.status === 'approved' || scope.row.status === 'completed'">
								<el-descriptions-item label="联系人">{{ scope.row.contactName || '—' }}</el-descriptions-item>
								<el-descriptions-item label="联系电话">{{ scope.row.contactPhone || '—' }}</el-descriptions-item>
								<el-descriptions-item label="微信">{{ scope.row.contactWechat || '—' }}</el-descriptions-item>
								<el-descriptions-item label="公司地点">{{ scope.row.address || '—' }}</el-descriptions-item>
							</template>
							<el-descriptions-item v-else-if="scope.row.status === 'rejected'" label="拒绝原因" :span="2">
								{{ scope.row.reason ? scope.row.reason : '很抱歉，本次申请未通过（管理员未填写理由）' }}
							</el-descriptions-item>
							<el-descriptions-item v-else label="审核状态" :span="2"> 申请人信息已提交，管理员审核中… </el-descriptions-item>
						</el-descriptions>
					</template>
				</el-table-column>
				<el-table-column type="index" label="序号" width="60" />
				<el-table-column prop="projectTitle" label="项目名称" show-overflow-tooltip min-width="220" />
				<el-table-column prop="type" label="服务类型" width="150" />
				<el-table-column prop="companyName" label="发布公司" show-overflow-tooltip min-width="180" />
				<el-table-column prop="createTime" label="申请时间" width="170" />
				<el-table-column label="状态" width="110">
					<template #default="scope">
						<el-tag type="warning" v-if="scope.row.status === 'pending'">待审核</el-tag>
						<el-tag type="primary" v-else-if="scope.row.status === 'approved'">进行中</el-tag>
						<el-tag type="success" v-else-if="scope.row.status === 'completed'">已完成</el-tag>
						<el-tag type="danger" v-else>已拒绝</el-tag>
					</template>
				</el-table-column>
				<el-table-column label="操作" width="150" fixed="right">
					<template #default="scope">
						<el-button size="small" text type="primary" @click="onView(scope.row)">查看</el-button>
						<el-button v-if="scope.row.status === 'pending'" size="small" text type="danger" @click="onWithdraw(scope.row)">撤销</el-button>
					</template>
				</el-table-column>
			</el-table>
			<el-pagination
				@size-change="onHandleSizeChange"
				@current-change="onHandleCurrentChange"
				class="mt15"
				:pager-count="5"
				:page-sizes="[10, 20, 30]"
				v-model:current-page="state.tableData.param.pageNum"
				background
				v-model:page-size="state.tableData.param.pageSize"
				layout="total, sizes, prev, pager, next, jumper"
				:total="state.tableData.total"
			>
			</el-pagination>
		</el-card>
	</div>
</template>

<script setup lang="ts" name="myProject">
import { reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useApplyApi } from '/@/api/apply';

// 定义变量内容
const router = useRouter();
const { getMine, remove } = useApplyApi();

const state = reactive({
	status: '',
	allData: [] as ApplyItem[],
	tableData: {
		data: [] as ApplyItem[],
		total: 0,
		loading: false,
		param: {
			pageNum: 1,
			pageSize: 10,
		},
	},
});

// 统计
const stats = computed(() => {
	const list = state.allData;
	return {
		pending: list.filter((v) => v.status === 'pending').length,
		approved: list.filter((v) => v.status === 'approved').length,
		completed: list.filter((v) => v.status === 'completed').length,
		rejected: list.filter((v) => v.status === 'rejected').length,
	};
});

// 前端分页显示
const slicePage = () => {
	const { pageNum, pageSize } = state.tableData.param;
	let list = state.allData;
	if (state.status) list = list.filter((v) => v.status === state.status);
	const start = (pageNum - 1) * pageSize;
	state.tableData.total = list.length;
	state.tableData.data = list.slice(start, start + pageSize);
};

// 获取数据
const getTableData = async () => {
	state.tableData.loading = true;
	try {
		const res: any = await getMine();
		state.allData = res.data?.list || [];
		slicePage();
	} finally {
		state.tableData.loading = false;
	}
};
// 切换状态筛选
const onFilter = () => {
	state.tableData.param.pageNum = 1;
	slicePage();
};
// 查看项目详情
const onView = (row: ApplyItem) => {
	router.push({ path: '/pages/filtering/details', query: { id: row.projectId } });
};
// 撤销申请（仅待审核）
const onWithdraw = (row: ApplyItem) => {
	ElMessageBox.confirm(`确定撤销对「${row.projectTitle}」的申请吗？`, '撤销申请', {
		confirmButtonText: '确定撤销',
		cancelButtonText: '取消',
		type: 'warning',
	})
		.then(async () => {
			await remove(row.id);
			ElMessage.success('已撤销申请');
			getTableData();
		})
		.catch(() => {});
};
// 分页
const onHandleSizeChange = (val: number) => {
	state.tableData.param.pageSize = val;
	state.tableData.param.pageNum = 1;
	slicePage();
};
const onHandleCurrentChange = (val: number) => {
	state.tableData.param.pageNum = val;
	slicePage();
};

onMounted(() => {
	getTableData();
});
</script>

<style scoped lang="scss">
.my-project {
	.my-project-stat {
		display: flex;
		gap: 15px;
		flex-wrap: wrap;
		.stat-item {
			flex: 1;
			min-width: 120px;
			padding: 16px;
			border-radius: 6px;
			background: var(--next-bg-main-color);
			text-align: center;
			.stat-num {
				font-size: 26px;
				font-weight: bold;
				color: var(--el-text-color-primary);
			}
			.stat-label {
				margin-top: 6px;
				font-size: 13px;
				color: var(--el-text-color-secondary);
			}
			.stat-blue {
				color: var(--el-color-primary);
			}
			.stat-green {
				color: var(--el-color-success);
			}
			.stat-red {
				color: var(--el-color-danger);
			}
		}
	}
}
</style>
