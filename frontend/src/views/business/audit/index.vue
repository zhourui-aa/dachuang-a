<template>
	<div class="audit-container layout-padding">
		<el-card shadow="hover" class="layout-padding-auto">
			<div class="audit-search mb15">
				<el-radio-group v-model="state.status" @change="getTableData">
					<el-radio-button label="">全部</el-radio-button>
					<el-radio-button label="pending">待审核</el-radio-button>
					<el-radio-button label="approved">已通过</el-radio-button>
					<el-radio-button label="rejected">已拒绝</el-radio-button>
				</el-radio-group>
				<span class="audit-tip">（仅显示你发布的项目收到的申请）</span>
			</div>
			<el-table :data="state.tableData.data" v-loading="state.tableData.loading" style="width: 100%">
				<el-table-column type="index" label="序号" width="60" />
				<el-table-column prop="projectTitle" label="申请项目" show-overflow-tooltip min-width="200" />
				<el-table-column prop="studentName" label="学生姓名" width="110" />
				<el-table-column prop="studentPhone" label="手机号" width="140" />
				<el-table-column prop="studentWechat" label="微信" width="130" show-overflow-tooltip />
				<el-table-column label="学校 / 专业" min-width="180" show-overflow-tooltip>
					<template #default="scope">{{ scope.row.studentSchool }} {{ scope.row.studentMajor ? '· ' + scope.row.studentMajor : '' }}</template>
				</el-table-column>
				<el-table-column prop="remark" label="备注" show-overflow-tooltip min-width="160" />
				<el-table-column prop="createTime" label="申请时间" width="170" show-overflow-tooltip />
				<el-table-column label="状态" width="100">
					<template #default="scope">
						<el-tag type="warning" v-if="scope.row.status === 'pending'">待审核</el-tag>
						<el-tag type="success" v-else-if="scope.row.status === 'approved'">已通过</el-tag>
						<el-tag type="primary" v-else-if="scope.row.status === 'completed'">已完成</el-tag>
						<el-tag type="danger" v-else>已拒绝</el-tag>
					</template>
				</el-table-column>
				<el-table-column label="操作" width="240" fixed="right">
					<template #default="scope">
						<el-button size="small" text type="primary" @click="onViewAbility(scope.row)">查看报告</el-button>
						<el-button size="small" text type="success" :disabled="scope.row.status === 'approved' || scope.row.status === 'completed'" @click="onAudit(scope.row, 'approved')">
							通过
						</el-button>
						<el-button size="small" text type="danger" :disabled="scope.row.status === 'rejected'" @click="onAudit(scope.row, 'rejected')">
							拒绝
						</el-button>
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

		<!-- 学生能力分析弹窗 -->
		<el-dialog v-model="state.reportVisible" :title="`能力分析 · ${state.reportStudent}`" width="760px" destroy-on-close>
			<div v-loading="state.reportLoading">
				<AbilityReport v-if="state.report" :report="state.report" />
				<el-empty v-else-if="!state.reportLoading" description="该学生还没有做过能力分析" />
			</div>
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="auditManage">
import { reactive, onMounted, defineAsyncComponent } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useApplyApi } from '/@/api/apply';
import { useAiApi } from '/@/api/ai';

// 引入共用的能力报告组件
const AbilityReport = defineAsyncComponent(() => import('/@/components/abilityReport/index.vue'));

const { getList, updateStatus } = useApplyApi();
const { getUserReport } = useAiApi();

const state = reactive({
	status: '',
	allData: [] as ApplyItem[],
	reportVisible: false,
	reportLoading: false,
	report: null as any,
	reportStudent: '',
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
		const res: any = await getList({ status: state.status || undefined });
		state.allData = res.data?.list || [];
		state.tableData.param.pageNum = 1;
		slicePage();
	} finally {
		state.tableData.loading = false;
	}
};
// 查看学生能力分析
const onViewAbility = async (row: ApplyItem) => {
	state.reportStudent = row.studentName || row.studentId;
	state.report = null;
	state.reportVisible = true;
	state.reportLoading = true;
	try {
		const res: any = await getUserReport(row.studentId);
		state.report = res.data || null;
	} catch (e) {
		/* 忽略 */
	} finally {
		state.reportLoading = false;
	}
};
// 审核
const onAudit = (row: ApplyItem, status: 'approved' | 'rejected') => {
	if (status === 'rejected') {
		ElMessageBox.prompt(`拒绝「${row.studentName}」对「${row.projectTitle}」的申请。可填写拒绝理由（选填，学生会看到）：`, '拒绝申请', {
			confirmButtonText: '确定拒绝',
			cancelButtonText: '取消',
			inputType: 'textarea',
			inputPlaceholder: '选填，不填也可以',
			inputValidator: () => true,
		})
			.then(async ({ value }) => {
				await updateStatus(row.id, { status: 'rejected', reason: (value || '').trim() });
				ElMessage.success('已拒绝');
				getTableData();
			})
			.catch(() => {});
		return;
	}
	ElMessageBox.confirm(`确定通过「${row.studentName}」对「${row.projectTitle}」的申请吗？`, '审核确认', {
		confirmButtonText: '确定通过',
		cancelButtonText: '取消',
		type: 'warning',
	})
		.then(async () => {
			await updateStatus(row.id, { status: 'approved' });
			ElMessage.success('已通过');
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
.audit-container {
	.audit-search {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		.audit-tip {
			margin-left: 10px;
			color: var(--el-text-color-secondary);
			font-size: 13px;
		}
	}
}
</style>
