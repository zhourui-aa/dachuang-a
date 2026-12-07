<template>
	<div class="ability-report-comp" v-if="report">
		<!-- ① 综合得分 -->
		<div class="ar-score">
			<div class="ar-score-num">{{ report.total }}</div>
			<div class="ar-score-meta">
				<div class="ar-score-label">综合得分</div>
				<el-tag :type="levelType(report.level)" effect="dark" class="mt5">{{ report.level }}</el-tag>
			</div>
		</div>

		<!-- ④ 能力维度 -->
		<div class="ar-title">能力维度评分</div>
		<div ref="chartRef" class="ar-chart"></div>
		<el-table :data="report.dimensions" size="small" border>
			<el-table-column prop="name" label="维度" width="110" />
			<el-table-column prop="score" label="得分" width="80" />
			<el-table-column prop="comment" label="点评" show-overflow-tooltip />
		</el-table>

		<!-- ② 技术栈 -->
		<div class="ar-title">技术栈</div>
		<div class="ar-tech" v-if="report.techStack && report.techStack.length">
			<div v-for="(g, i) in report.techStack" :key="i" class="ar-tech-group">
				<span class="ar-tech-cat">{{ g.category }}</span>
				<el-tag v-for="t in g.items" :key="t" class="ar-tech-tag" effect="plain">{{ t }}</el-tag>
			</div>
		</div>
		<div v-else class="ar-empty">暂无</div>

		<!-- ③ 项目经历 -->
		<div class="ar-title">项目经历</div>
		<div v-if="report.projects && report.projects.length" class="ar-projects">
			<div v-for="(p, i) in report.projects" :key="i" class="ar-project">
				<div class="ar-project-name">{{ p.name }}</div>
				<div class="ar-project-line"><span class="k">角色：</span>{{ p.role || '—' }}</div>
				<div class="ar-project-line"><span class="k">技术：</span>{{ p.tech || '—' }}</div>
				<div class="ar-project-line"><span class="k">亮点：</span>{{ p.highlight || '暂无' }}</div>
			</div>
		</div>
		<div v-else class="ar-empty">暂无</div>

		<!-- ⑤ 亮点 -->
		<div class="ar-title">亮点</div>
		<ul class="ar-highlights">
			<li v-for="(h, i) in report.highlights" :key="i">{{ h }}</li>
		</ul>

		<div v-if="report.fallback" class="ar-fallback">当前为规则版分析（后端未配置大模型 Key），接入后可获得 AI 精准点评。</div>
	</div>
</template>

<script setup lang="ts" name="abilityReport">
import { ref, onMounted, nextTick, watch } from 'vue';
import * as echarts from 'echarts';

// props
const props = defineProps<{ report: any }>();

const chartRef = ref();
let chart: any = null;

// 等级 → 标签颜色
const levelType = (level: string) => {
	if (level === '优秀') return 'success';
	if (level === '良好') return 'primary';
	if (level === '合格') return 'warning';
	return 'danger';
};
// 渲染雷达图
const renderChart = () => {
	nextTick(() => {
		if (!chartRef.value || !props.report?.dimensions) return;
		if (chart) chart.dispose();
		chart = echarts.init(chartRef.value);
		const dims = props.report.dimensions;
		chart.setOption({
			tooltip: {},
			radar: {
				indicator: dims.map((d: any) => ({ name: d.name, max: 100 })),
				radius: '62%',
			},
			series: [
				{
					type: 'radar',
					data: [{ value: dims.map((d: any) => d.score), name: '能力评分', areaStyle: { opacity: 0.28 } }],
					lineStyle: { width: 2 },
				},
			],
		});
	});
};

onMounted(renderChart);
watch(() => props.report, renderChart, { deep: true });
</script>

<style scoped lang="scss">
.ability-report-comp {
	.ar-score {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 15px;
		padding: 10px 0 5px;
		.ar-score-num {
			font-size: 54px;
			font-weight: bold;
			color: var(--el-color-primary);
			line-height: 1;
		}
		.ar-score-meta {
			text-align: left;
			.ar-score-label {
				color: var(--el-text-color-secondary);
				font-size: 14px;
			}
		}
	}
	.ar-title {
		font-weight: bold;
		color: var(--el-text-color-primary);
		margin: 18px 0 10px;
		padding-left: 10px;
		border-left: 3px solid var(--el-color-primary);
	}
	.ar-chart {
		width: 100%;
		height: 280px;
	}
	.ar-tech {
		.ar-tech-group {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			margin-bottom: 8px;
			.ar-tech-cat {
				width: 80px;
				color: var(--el-text-color-secondary);
				font-size: 13px;
			}
			.ar-tech-tag {
				margin: 0 8px 6px 0;
			}
		}
	}
	.ar-projects {
		.ar-project {
			padding: 12px 14px;
			border-radius: 6px;
			background: var(--next-bg-main-color);
			margin-bottom: 10px;
			.ar-project-name {
				font-weight: bold;
				color: var(--el-text-color-primary);
				margin-bottom: 6px;
			}
			.ar-project-line {
				font-size: 13px;
				color: var(--el-text-color-regular);
				line-height: 1.8;
				.k {
					color: var(--el-text-color-secondary);
				}
			}
		}
	}
	.ar-highlights {
		padding-left: 18px;
		color: var(--el-text-color-regular);
		line-height: 1.9;
	}
	.ar-empty {
		color: var(--el-text-color-secondary);
		font-size: 13px;
	}
	.ar-fallback {
		margin-top: 12px;
		font-size: 12px;
		color: var(--el-color-warning);
	}
}
</style>
