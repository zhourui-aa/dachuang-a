<template>
	<div class="awarded layout-padding">
		<el-card shadow="hover" class="layout-padding-auto">
			<div class="awarded-search mb15">
				<el-radio-group v-model="state.status" @change="getTableData">
					<el-radio-button label="active">进行中</el-radio-button>
					<el-radio-button label="completed">已完成</el-radio-button>
					<el-radio-button label="">全部</el-radio-button>
				</el-radio-group>
				<span class="awarded-tip">（你发布的项目被学生接走后的记录，可在此确定完成）</span>
			</div>
			<el-table :data="state.tableData.data" v-loading="state.tableData.loading" style="width: 100%">
				<el-table-column type="index" label="序号" width="60" />
				<el-table-column prop="projectTitle" label="项目名称" show-overflow-tooltip min-width="200" />
				<el-table-column prop="studentName" label="接单学生" width="110" />
				<el-table-column prop="studentPhone" label="手机号" width="140" />
				<el-table-column prop="studentWechat" label="微信" width="130" show-overflow-tooltip />
				<el-table-column prop="createTime" label="接单时间" width="170" show-overflow-tooltip />
				<el-table-column label="状态" width="110">
					<template #default="scope">
						<el-tag type="primary" v-if="scope.row.status === 'approved'">进行中</el-tag>
						<el-tag type="success" v-else-if="scope.row.status === 'completed'">已完成</el-tag>
					</template>
				</el-table-column>
				<el-table-column label="操作" width="120" fixed="right">
					<template #default="scope">
						<el-button v-if="scope.row.status === 'approved'" size="small" text type="success" @click="onComplete(scope.row)">
							确定完成
						</el-button>
						<span v-else class="awarded-done">已完成</span>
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

<script setup lang="ts" name="awardedManage">
import { reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useApplyApi } from '/@/api/apply';

const { getAwarded, complete } = useApplyApi();

const state = reactive({
	status: 'active',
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

// 前端分页
const slicePage = () => {
	const { pageNum, pageSize } = state.tableData.param;
	const start = (pageNum - 1) * pageSize;
	state.tableData.total = state.allData.length;
	state.tableData.data = state.allData.slice(start, start + pageSize);
};

// 获取数据
const getTableData = async () => {
	state.tableData.loading = true;
	try {
		const params = state.status === 'active' ? { status: 'approved' } : state.status === 'completed' ? { status: 'completed' } : {};
		const res: any = await getAwarded(params);
		state.allData = res.data?.list || [];
		state.tableData.param.pageNum = 1;
		slicePage();
	} finally {
		state.tableData.loading = false;
	}
};
// 确定完成
const onComplete = (row: ApplyItem) => {
	ElMessageBox.confirm(`确定将「${row.projectTitle}」（接单学生：${row.studentName}）标记为已完成吗？`, '确定完成', {
		confirmButtonText: '确定完成',
		cancelButtonText: '取消',
		type: 'warning',
	})
		.then(async () => {
			await complete(row.id);
			ElMessage.success('已标记为完成');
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
.awarded {
	.awarded-search {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		.awarded-tip {
			margin-left: 10px;
			color: var(--el-text-color-secondary);
			font-size: 13px;
		}
	}
	.awarded-done {
		color: var(--el-text-color-secondary);
		font-size: 13px;
	}
}
</style>
