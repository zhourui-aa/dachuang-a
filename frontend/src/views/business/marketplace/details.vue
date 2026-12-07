<template>
	<div class="project-detail layout-pd">
		<el-card shadow="hover" class="mb15" v-loading="state.loading">
			<div class="detail-head">
				<div class="detail-head-title">{{ project?.title || '项目不存在' }}</div>
				<div class="detail-head-tags">
					<el-tag v-if="project?.type">{{ project.type }}</el-tag>
					<el-tag type="warning" v-if="project?.level" class="ml5">{{ project.level }}</el-tag>
					<el-tag :type="project?.status ? 'success' : 'info'" class="ml5">{{ project?.status ? '招募中' : '已下架' }}</el-tag>
				</div>
			</div>
			<el-descriptions :column="2" border class="mt15">
				<el-descriptions-item label="项目预算">￥{{ project?.price }}</el-descriptions-item>
				<el-descriptions-item label="预计工期">{{ project?.cycle }} 天</el-descriptions-item>
				<el-descriptions-item label="发布公司">{{ project?.companyName || '—' }}</el-descriptions-item>
				<el-descriptions-item label="发布时间">{{ project?.createTime || '—' }}</el-descriptions-item>
				<el-descriptions-item label="项目描述" :span="2">{{ project?.desc || '暂无描述' }}</el-descriptions-item>
			</el-descriptions>
		</el-card>

		<el-card shadow="hover" v-if="!isAdmin" v-loading="state.loading">
			<template #header>
				<div class="detail-card-header">接单申请</div>
			</template>

			<div v-if="!project" class="detail-empty">项目不存在或已删除</div>

			<!-- 已通过 / 已完成：显示联系方式 -->
			<div v-else-if="status === 'approved' || status === 'completed'">
				<el-alert
					:title="status === 'completed' ? '项目已完成 🎉，以下为联系方式' : '恭喜，你的申请已通过！以下是该项目的联系方式 👇'"
					type="success"
					:closable="false"
					class="mb15"
				/>
				<el-descriptions :column="2" border>
					<el-descriptions-item label="联系人">{{ project.contactName || '—' }}</el-descriptions-item>
					<el-descriptions-item label="联系电话">{{ project.contactPhone || '—' }}</el-descriptions-item>
					<el-descriptions-item label="微信">{{ project.contactWechat || '—' }}</el-descriptions-item>
					<el-descriptions-item label="公司地点">{{ project.address || '—' }}</el-descriptions-item>
				</el-descriptions>
			</div>

			<!-- 审核中 -->
			<div v-else-if="status === 'pending'">
				<el-alert title="申请已提交，正在等待管理员审核，请耐心等待…" type="warning" :closable="false" />
				<div class="detail-tip mt15 mb15">提交后管理员会尽快处理</div>
				<el-button type="danger" plain @click="onWithdraw">撤销申请</el-button>
			</div>

			<!-- 被拒绝 -->
			<div v-else-if="status === 'rejected'">
				<el-alert
					:title="reason ? '很抱歉，你的申请未通过。拒绝原因：' + reason : '很抱歉，你的申请未通过（管理员未填写理由）。'"
					type="error"
					:closable="false"
					class="mb15"
				/>
				<el-button type="primary" @click="onOpenApply">重新申请</el-button>
			</div>

			<!-- 未申请 -->
			<div v-else>
				<div class="detail-tip mb15">提交你的个人信息申请接单，管理员审核通过后即可查看公司联系方式。</div>
				<el-button type="primary" @click="onOpenApply">申请接单</el-button>
			</div>
		</el-card>

		<ApplyDialog ref="applyDialogRef" :project="project" @refresh="loadDetail" />
	</div>
</template>

<script setup lang="ts" name="pagesFilteringDetails">
import { defineAsyncComponent, ref, reactive, computed, onMounted, onActivated } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useProjectApi } from '/@/api/project';
import { useApplyApi } from '/@/api/apply';
import { useUserInfo } from '/@/stores/userInfo';

// 引入组件
const ApplyDialog = defineAsyncComponent(() => import('/@/views/business/marketplace/applyDialog.vue'));

// 定义变量内容
const route = useRoute();
const applyDialogRef = ref();
const { getDetail } = useProjectApi();
const { remove: removeApply } = useApplyApi();
const storesUserInfo = useUserInfo();
const { userInfos } = storeToRefs(storesUserInfo);

const state = reactive({
	loading: false,
	project: null as any,
});

const project = computed(() => state.project);
const status = computed(() => state.project?.myApplyStatus || '');
const reason = computed(() => state.project?.myApplyReason || '');
const isAdmin = computed(() => (userInfos.value.roles || []).includes('admin'));

// 加载详情
const loadDetail = async () => {
	if (!route.query.id) return;
	state.loading = true;
	try {
		const res: any = await getDetail(route.query.id as string);
		state.project = res.data;
	} finally {
		state.loading = false;
	}
};
// 打开申请弹窗
const onOpenApply = () => {
	applyDialogRef.value.openDialog();
};
// 撤销申请
const onWithdraw = () => {
	ElMessageBox.confirm('确定撤销对该项目的申请吗？', '撤销申请', {
		confirmButtonText: '确定撤销',
		cancelButtonText: '取消',
		type: 'warning',
	})
		.then(async () => {
			await removeApply(state.project.myApplyId);
			ElMessage.success('已撤销申请');
			loadDetail();
		})
		.catch(() => {});
};

onMounted(() => {
	loadDetail();
});
onActivated(() => {
	loadDetail();
});
</script>

<style scoped lang="scss">
.project-detail {
	.detail-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		.detail-head-title {
			font-size: 18px;
			font-weight: bold;
			color: var(--el-text-color-primary);
		}
		.detail-head-tags {
			display: flex;
			align-items: center;
		}
	}
	.detail-card-header {
		font-weight: bold;
	}
	.detail-tip {
		color: var(--el-text-color-secondary);
		font-size: 13px;
	}
	.detail-empty {
		color: var(--el-text-color-secondary);
		padding: 20px 0;
	}
}
</style>
