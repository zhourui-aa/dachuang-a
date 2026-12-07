<template>
	<div class="personal layout-pd">
		<el-row>
			<!-- 个人信息 -->
			<el-col :xs="24" :sm="24">
				<el-card shadow="hover" header="个人信息" v-loading="state.loading">
					<div class="personal-user">
						<div class="personal-user-left">
							<img class="personal-avatar" :src="avatar" />
						</div>
						<div class="personal-user-right">
							<el-row>
								<el-col :span="24" class="personal-title mb18">{{ currentTime }}，{{ displayName }}，欢迎回来！</el-col>
								<el-col :span="24">
									<el-row>
										<el-col :xs="24" :sm="8" class="personal-item mb6">
											<div class="personal-item-label">账号：</div>
											<div class="personal-item-value">{{ userInfos.userName || '—' }}</div>
										</el-col>
										<el-col :xs="24" :sm="16" class="personal-item mb6">
											<div class="personal-item-label">身份：</div>
											<div class="personal-item-value">{{ roleText }}</div>
										</el-col>
									</el-row>
								</el-col>
								<el-col :span="24">
									<el-row>
										<el-col :xs="24" :sm="8" class="personal-item mb6">
											<div class="personal-item-label">手机号：</div>
											<div class="personal-item-value">{{ userInfos.phone || '未填写' }}</div>
										</el-col>
										<el-col :xs="24" :sm="16" class="personal-item mb6">
											<div class="personal-item-label">邮箱：</div>
											<div class="personal-item-value">{{ userInfos.email || '未填写' }}</div>
										</el-col>
									</el-row>
								</el-col>
								<el-col :span="24">
									<el-row>
										<el-col :xs="24" :sm="8" class="personal-item mb6">
											<div class="personal-item-label">学校：</div>
											<div class="personal-item-value">{{ userInfos.school || '未填写' }}</div>
										</el-col>
										<el-col :xs="24" :sm="16" class="personal-item mb6">
											<div class="personal-item-label">专业：</div>
											<div class="personal-item-value">{{ userInfos.major || '未填写' }}</div>
										</el-col>
									</el-row>
								</el-col>
							</el-row>
						</div>
					</div>
				</el-card>
			</el-col>

			<!-- 能力分析报告（仅学生） -->
			<el-col :span="24" v-if="!isAdmin">
				<el-card shadow="hover" class="mt15 ability-report-card" header="能力分析报告" v-loading="state.reportLoading">
					<div v-if="state.report">
						<div class="ability-report">
							<div class="ability-report-score">
								<div class="ability-report-score-num">{{ state.report.total }}</div>
								<div class="ability-report-score-label">综合得分</div>
								<el-tag :type="levelType(state.report.level)" effect="dark" size="small" class="mt5">{{ state.report.level }}</el-tag>
							</div>
							<div class="ability-report-body">
								<div class="ability-report-block">
									<div class="ability-report-block-title">技术栈</div>
									<div class="ability-report-tags">
										<template v-for="(g, i) in state.report.techStack" :key="i">
											<el-tag v-for="t in g.items" :key="t" size="small" effect="plain" class="ability-report-tag">{{ t }}</el-tag>
										</template>
									</div>
								</div>
								<div class="ability-report-block">
									<div class="ability-report-block-title">亮点</div>
									<ul class="ability-report-highlights">
										<li v-for="(h, i) in state.report.highlights" :key="i">{{ h }}</li>
									</ul>
								</div>
							</div>
						</div>
						<div class="ability-report-time">
							生成时间：{{ state.report.createTime }}
							<el-button text type="primary" size="small" class="ml10" @click="state.reportVisible = true">查看完整报告</el-button>
							<el-button text type="primary" size="small" @click="goAbility">去重新测评</el-button>
						</div>
					</div>
					<el-empty v-else description="还没有能力分析报告">
						<el-button type="primary" @click="goAbility">去生成能力报告</el-button>
					</el-empty>
				</el-card>
			</el-col>

			<!-- 能力分析历史（仅学生） -->
			<el-col :span="24" v-if="!isAdmin">
				<el-card shadow="hover" class="mt15" header="能力分析历史" v-loading="state.reportsLoading">
					<div v-if="state.reports.length">
						<div ref="trendRef" class="ability-trend"></div>
						<el-table :data="state.reports" size="small" border class="mt15">
							<el-table-column type="index" label="#" width="60" />
							<el-table-column prop="createTime" label="生成时间" />
							<el-table-column prop="total" label="综合得分" width="120" />
						</el-table>
					</div>
					<el-empty v-else description="暂无历史报告" />
				</el-card>
			</el-col>

			<!-- 更新信息 -->
			<el-col :span="24">
				<el-card shadow="hover" class="mt15 personal-edit" header="更新信息">
					<div class="personal-edit-title">基本信息</div>
					<el-form :model="state.personalForm" size="default" label-width="56px" class="mt35">
						<el-row :gutter="35">
							<el-col :xs="24" :sm="12" :md="8" class="mb20">
								<el-form-item label="昵称">
									<el-input v-model="state.personalForm.nickName" placeholder="请输入昵称" clearable></el-input>
								</el-form-item>
							</el-col>
							<el-col :xs="24" :sm="12" :md="8" class="mb20">
								<el-form-item label="手机号">
									<el-input v-model="state.personalForm.phone" placeholder="请输入手机号" clearable></el-input>
								</el-form-item>
							</el-col>
							<el-col :xs="24" :sm="12" :md="8" class="mb20">
								<el-form-item label="微信">
									<el-input v-model="state.personalForm.wechat" placeholder="请输入微信号" clearable></el-input>
								</el-form-item>
							</el-col>
							<el-col :xs="24" :sm="12" :md="8" class="mb20">
								<el-form-item label="邮箱">
									<el-input v-model="state.personalForm.email" placeholder="请输入邮箱" clearable></el-input>
								</el-form-item>
							</el-col>
							<el-col :xs="24" :sm="12" :md="8" class="mb20">
								<el-form-item label="学校">
									<el-input v-model="state.personalForm.school" placeholder="请输入学校" clearable></el-input>
								</el-form-item>
							</el-col>
							<el-col :xs="24" :sm="12" :md="8" class="mb20">
								<el-form-item label="专业">
									<el-input v-model="state.personalForm.major" placeholder="请输入专业" clearable></el-input>
								</el-form-item>
							</el-col>
							<el-col :span="24">
								<el-form-item>
									<el-button type="primary" :loading="state.saving" @click="onSubmit">
										<el-icon><ele-Position /></el-icon>
										更新个人信息
									</el-button>
								</el-form-item>
							</el-col>
						</el-row>
					</el-form>
				</el-card>
			</el-col>
		</el-row>

		<!-- 完整能力报告弹窗 -->
		<el-dialog v-model="state.reportVisible" title="综合能力分析报告" width="760px" destroy-on-close>
			<AbilityReport v-if="state.report" :report="state.report" />
		</el-dialog>
	</div>
</template>

<script setup lang="ts" name="personal">
import { reactive, computed, onMounted, nextTick, ref, defineAsyncComponent } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import * as echarts from 'echarts';
import { formatAxis } from '/@/utils/formatTime';
import { useUserInfo } from '/@/stores/userInfo';
import { useUserApi } from '/@/api/user';
import { useAiApi } from '/@/api/ai';
import { Session } from '/@/utils/storage';

// 引入共用的能力报告组件
const AbilityReport = defineAsyncComponent(() => import('/@/components/abilityReport/index.vue'));

// 定义变量内容
const storesUserInfo = useUserInfo();
const { userInfos } = storeToRefs(storesUserInfo);
const { updateProfile } = useUserApi();
const { getLatestReport, getReports } = useAiApi();
const router = useRouter();
const trendRef = ref();
let trendChart: any = null;

const state = reactive({
	loading: false,
	saving: false,
	reportLoading: false,
	reportsLoading: false,
	report: null as any,
	reportVisible: false,
	reports: [] as any[],
	personalForm: {
		nickName: '',
		phone: '',
		wechat: '',
		email: '',
		school: '',
		major: '',
	},
});

// 当前时间提示语
const currentTime = computed(() => formatAxis(new Date()));
// 显示名
const displayName = computed(() => (userInfos.value as any).nickName || userInfos.value.userName || '');
// 身份
const roleText = computed(() => ((userInfos.value.roles || []).includes('admin') ? '管理员' : '学生'));
// 是否管理员（能力分析仅学生可见）
const isAdmin = computed(() => (userInfos.value.roles || []).includes('admin'));
// 头像
const avatar = computed(
	() =>
		userInfos.value.photo ||
		'https://img2.baidu.com/it/u=1978192862,2048448374&fm=253&fmt=auto&app=138&f=JPEG?w=504&h=500'
);
// 用当前用户信息填充表单
const fillForm = () => {
	const u: any = userInfos.value;
	state.personalForm = {
		nickName: u.nickName || '',
		phone: u.phone || '',
		wechat: u.wechat || '',
		email: u.email || '',
		school: u.school || '',
		major: u.major || '',
	};
};
// 提交保存
const onSubmit = async () => {
	state.saving = true;
	try {
		await updateProfile(state.personalForm);
		ElMessage.success('更新成功');
		// 刷新本地缓存的用户信息
		Session.remove('userInfo');
		await storesUserInfo.setUserInfos();
		fillForm();
	} finally {
		state.saving = false;
	}
};

// 去能力分析页
const goAbility = () => {
	router.push('/ai');
};
// 等级 → 标签颜色
const levelType = (level: string) => {
	if (level === '优秀') return 'success';
	if (level === '良好') return 'primary';
	if (level === '合格') return 'warning';
	return 'danger';
};
// 渲染分数变化折线图
const renderTrend = () => {
	nextTick(() => {
		if (!trendRef.value || state.reports.length === 0) return;
		if (trendChart) trendChart.dispose();
		trendChart = echarts.init(trendRef.value);
		const labels = state.reports.map((r: any, i: number) => '第' + (i + 1) + '次');
		const data = state.reports.map((r: any) => r.total);
		trendChart.setOption({
			tooltip: {
				trigger: 'axis',
				formatter: (params: any) => {
					const r = state.reports[params[0].dataIndex];
					return r.createTime + '<br/>综合得分：' + r.total;
				},
			},
			grid: { left: 40, right: 20, top: 30, bottom: 30 },
			xAxis: { type: 'category', data: labels },
			yAxis: { type: 'value', min: 0, max: 100 },
			series: [{ type: 'line', smooth: true, data, areaStyle: { opacity: 0.15 }, symbolSize: 8 }],
		});
	});
};

onMounted(async () => {
	state.loading = true;
	try {
		if (!userInfos.value.userName) await storesUserInfo.setUserInfos();
		fillForm();
	} finally {
		state.loading = false;
	}
	// 拉取最新能力报告
	state.reportLoading = true;
	try {
		const res: any = await getLatestReport();
		state.report = res.data || null;
	} catch (e) {
		/* 忽略 */
	} finally {
		state.reportLoading = false;
	}
	// 拉取历史报告
	state.reportsLoading = true;
	try {
		const res: any = await getReports();
		state.reports = res.data || [];
		renderTrend();
	} catch (e) {
		/* 忽略 */
	} finally {
		state.reportsLoading = false;
	}
});
</script>

<style scoped lang="scss">
@import '../../../theme/mixins/index.scss';
.personal {
	.personal-user {
		height: 130px;
		display: flex;
		align-items: center;
		.personal-user-left {
			width: 100px;
			height: 130px;
			border-radius: 3px;
			overflow: hidden;
			.personal-avatar {
				width: 100%;
				height: 100%;
				object-fit: cover;
				border-radius: 3px;
			}
		}
		.personal-user-right {
			flex: 1;
			padding: 0 15px;
			.personal-title {
				font-size: 18px;
				@include text-ellipsis(1);
			}
			.personal-item {
				display: flex;
				align-items: center;
				font-size: 13px;
				.personal-item-label {
					color: var(--el-text-color-secondary);
					@include text-ellipsis(1);
				}
				.personal-item-value {
					@include text-ellipsis(1);
				}
			}
		}
	}
	.personal-edit {
		.personal-edit-title {
			position: relative;
			padding-left: 10px;
			color: var(--el-text-color-regular);
			&::after {
				content: '';
				width: 2px;
				height: 10px;
				position: absolute;
				left: 0;
				top: 50%;
				transform: translateY(-50%);
				background: var(--el-color-primary);
			}
		}
	}
	.ability-report-card {
		.ability-report {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: 30px;
			.ability-report-score {
				text-align: center;
				min-width: 110px;
				.ability-report-score-num {
					font-size: 42px;
					font-weight: bold;
					color: var(--el-color-primary);
					line-height: 1;
				}
				.ability-report-score-label {
					margin-top: 6px;
					color: var(--el-text-color-secondary);
					font-size: 13px;
				}
			}
			.ability-report-body {
				flex: 1;
				min-width: 280px;
				.ability-report-block {
					margin-bottom: 10px;
					.ability-report-block-title {
						font-size: 13px;
						color: var(--el-text-color-secondary);
						margin-bottom: 6px;
					}
					.ability-report-tags {
						.ability-report-tag {
							margin: 0 8px 6px 0;
						}
					}
					.ability-report-highlights {
						padding-left: 18px;
						margin: 0;
						color: var(--el-text-color-regular);
						line-height: 1.9;
						font-size: 13px;
					}
				}
			}
		}
		.ability-report-time {
			margin-top: 12px;
			color: var(--el-text-color-secondary);
			font-size: 13px;
		}
	}
	.ability-trend {
		width: 100%;
		height: 240px;
	}
}
</style>
