<template>
	<div class="project-manage layout-padding">
		<el-card shadow="hover" class="layout-padding-auto">
			<div class="project-search mb15">
				<el-input
					v-model="state.keyword"
					size="default"
					placeholder="请输入项目名称"
					style="max-width: 220px"
					clearable
					@keyup.enter="getTableData"
				/>
				<el-button size="default" type="primary" class="ml10" @click="getTableData">
					<el-icon><ele-Search /></el-icon>
					查询
				</el-button>
				<el-button size="default" type="success" class="ml10" @click="onOpenAdd">
					<el-icon><ele-FolderAdd /></el-icon>
					新增项目
				</el-button>
				<span class="project-tip">（仅显示并管理你本人发布的项目）</span>
			</div>
			<el-table :data="state.tableData.data" v-loading="state.tableData.loading" style="width: 100%">
				<el-table-column type="index" label="序号" width="60" />
				<el-table-column prop="title" label="项目名称" show-overflow-tooltip min-width="220" />
				<el-table-column prop="type" label="服务类型" width="150" />
				<el-table-column prop="level" label="技术等级" width="100" />
				<el-table-column prop="cycle" label="工期(天)" width="100" />
				<el-table-column label="价格(元)" width="120">
					<template #default="scope">{{ scope.row.price }}</template>
				</el-table-column>
				<el-table-column label="状态" width="90">
					<template #default="scope">
						<el-tag type="success" v-if="scope.row.status">上架</el-tag>
						<el-tag type="info" v-else>下架</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="createTime" label="创建时间" width="180" show-overflow-tooltip />
				<el-table-column label="操作" width="120" fixed="right">
					<template #default="scope">
						<el-button size="small" text type="primary" @click="onOpenEdit(scope.row)">修改</el-button>
						<el-button size="small" text type="primary" @click="onRowDel(scope.row)">删除</el-button>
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
		<ProjectDialog ref="dialogRef" @refresh="getTableData" />
	</div>
</template>

<script setup lang="ts" name="projectManage">
import { defineAsyncComponent, reactive, onMounted, ref } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useProjectApi } from '/@/api/project';

// 引入组件
const ProjectDialog = defineAsyncComponent(() => import('/@/views/business/project/dialog.vue'));

const { getMine, remove } = useProjectApi();

// 定义变量内容
const dialogRef = ref();
const state = reactive({
	keyword: '',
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

// 获取数据
const getTableData = async () => {
	state.tableData.loading = true;
	try {
		const res: any = await getMine();
		let list: FilterListType[] = res.data?.list || [];
		if (state.keyword) list = list.filter((v) => (v.title || '').includes(state.keyword));
		const { pageNum, pageSize } = state.tableData.param;
		const start = (pageNum - 1) * pageSize;
		state.tableData.total = list.length;
		state.tableData.data = list.slice(start, start + pageSize);
	} finally {
		state.tableData.loading = false;
	}
};
// 新增
const onOpenAdd = () => {
	dialogRef.value.openDialog('add');
};
// 修改
const onOpenEdit = (row: FilterListType) => {
	dialogRef.value.openDialog('edit', row);
};
// 删除
const onRowDel = (row: FilterListType) => {
	ElMessageBox.confirm(`确定删除项目："${row.title}" 吗？`, '提示', {
		confirmButtonText: '删除',
		cancelButtonText: '取消',
		type: 'warning',
	})
		.then(async () => {
			await remove(row.id);
			ElMessage.success('删除成功');
			getTableData();
		})
		.catch(() => {});
};
// 分页
const onHandleSizeChange = (val: number) => {
	state.tableData.param.pageSize = val;
	state.tableData.param.pageNum = 1;
	getTableData();
};
const onHandleCurrentChange = (val: number) => {
	state.tableData.param.pageNum = val;
	getTableData();
};

// 页面加载时
onMounted(() => {
	getTableData();
});
</script>

<style scoped lang="scss">
.project-manage {
	.project-search {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		.project-tip {
			margin-left: 10px;
			color: var(--el-text-color-secondary);
			font-size: 13px;
		}
	}
}
</style>
