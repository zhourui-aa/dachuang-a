<template>
	<div class="link-container layout-pd">
		<el-card shadow="hover" class="mb15 link-header">
			<div class="link-header-title">
				<el-icon><ele-Link /></el-icon>
				<span class="ml5">常用链接</span>
			</div>
			<div class="link-header-sub">点击卡片将在新窗口打开对应网站</div>
		</el-card>

		<div v-for="(group, gi) in state.groups" :key="gi" class="link-group">
			<div class="link-group-title">
				<span class="link-group-bar"></span>
				{{ group.title }}
			</div>
			<el-row :gutter="15">
				<el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="6" class="mb15" v-for="(item, ii) in group.list" :key="ii">
					<div class="link-card" @click="onOpen(item)">
						<div class="link-card-icon" :style="{ background: item.bg, color: item.color }">
							<component :is="item.icon" />
						</div>
						<div class="link-card-body">
							<div class="link-card-name">{{ item.name }}</div>
							<div class="link-card-desc">{{ item.desc }}</div>
						</div>
						<el-icon class="link-card-arrow"><ele-TopRight /></el-icon>
					</div>
				</el-col>
			</el-row>
		</div>
	</div>
</template>

<script setup lang="ts" name="layoutLinkView">
import { reactive } from 'vue';

// 定义变量内容
const state = reactive({
	groups: [
		{
			title: '技术学习',
			list: [
				{ name: 'Vue 3 官方文档', desc: '渐进式 JavaScript 框架', url: 'https://cn.vuejs.org/', icon: 'ele-Document', bg: '#ecf5ff', color: '#409eff' },
				{ name: 'Element Plus', desc: '常用 UI 组件库文档', url: 'https://element-plus.org/zh-CN/', icon: 'ele-Platform', bg: '#f0f9eb', color: '#67c23a' },
				{ name: 'MDN Web 文档', desc: 'Web 开发权威参考', url: 'https://developer.mozilla.org/zh-CN/', icon: 'ele-Reading', bg: '#fdf6ec', color: '#e6a23c' },
				{ name: 'GitHub', desc: '全球最大代码托管平台', url: 'https://github.com/', icon: 'ele-Link', bg: '#f4f4f5', color: '#606266' },
			],
		},
		{
			title: '竞赛相关',
			list: [
				{ name: '全国大学生创业服务网', desc: '中国国际大学生创新大赛（互联网+）', url: 'https://cy.ncss.cn/', icon: 'ele-Trophy', bg: '#fef0f0', color: '#f56c6c' },
				{ name: '挑战杯官网', desc: '全国大学生课外学术科技作品竞赛', url: 'http://www.tiaozhanbei.net/', icon: 'ele-Medal', bg: '#fdf6ec', color: '#e6a23c' },
				{ name: '全国大学生数学建模竞赛', desc: '官方通知与赛题', url: 'https://www.mcm.edu.cn/', icon: 'ele-DataAnalysis', bg: '#ecf5ff', color: '#409eff' },
				{ name: '中国大学生计算机设计大赛', desc: '大赛官网', url: 'http://jsjds.blcu.edu.cn/', icon: 'ele-Cpu', bg: '#f0f9eb', color: '#67c23a' },
			],
		},
		{
			title: '外包 / 接单平台',
			list: [
				{ name: '猪八戒网', desc: '综合型服务交易平台', url: 'https://www.zbj.com/', icon: 'ele-Shop', bg: '#fef0f0', color: '#f56c6c' },
				{ name: '程序员客栈', desc: '程序员远程工作平台', url: 'https://www.proginn.com/', icon: 'ele-Guide', bg: '#ecf5ff', color: '#409eff' },
				{ name: '开源中国众包', desc: '软件众包 / 悬赏平台', url: 'https://zb.oschina.net/', icon: 'ele-ShoppingCart', bg: '#f0f9eb', color: '#67c23a' },
			],
		},
	],
});

// 打开链接
const onOpen = (item: { name: string; url: string }) => {
	window.open(item.url, '_blank');
};
</script>

<style scoped lang="scss">
.link-container {
	.link-header {
		.link-header-title {
			display: flex;
			align-items: center;
			font-size: 16px;
			font-weight: bold;
			color: var(--el-text-color-primary);
		}
		.link-header-sub {
			margin-top: 6px;
			font-size: 13px;
			color: var(--el-text-color-secondary);
		}
	}
	.link-group {
		margin-bottom: 10px;
		.link-group-title {
			display: flex;
			align-items: center;
			font-size: 15px;
			font-weight: bold;
			color: var(--el-text-color-primary);
			margin-bottom: 15px;
			.link-group-bar {
				display: inline-block;
				width: 4px;
				height: 16px;
				border-radius: 2px;
				background: var(--el-color-primary);
				margin-right: 8px;
			}
		}
	}
	.link-card {
		display: flex;
		align-items: center;
		padding: 16px;
		border-radius: 6px;
		background: var(--el-color-white);
		border: 1px solid var(--next-border-color-light);
		cursor: pointer;
		transition: all 0.3s ease;
		position: relative;
		overflow: hidden;
		&:hover {
			transform: translateY(-3px);
			box-shadow: 0 6px 18px var(--next-color-dark-hover);
			border-color: var(--el-color-primary-light-5);
			.link-card-arrow {
				opacity: 1;
				transform: translate(0, 0);
			}
		}
		.link-card-icon {
			width: 46px;
			height: 46px;
			border-radius: 10px;
			display: flex;
			align-items: center;
			justify-content: center;
			flex-shrink: 0;
			font-size: 22px;
		}
		.link-card-body {
			margin-left: 12px;
			overflow: hidden;
			.link-card-name {
				font-size: 15px;
				font-weight: bold;
				color: var(--el-text-color-primary);
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
			}
			.link-card-desc {
				margin-top: 4px;
				font-size: 12px;
				color: var(--el-text-color-secondary);
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
			}
		}
		.link-card-arrow {
			position: absolute;
			top: 10px;
			right: 10px;
			color: var(--el-color-primary);
			opacity: 0;
			transform: translate(-4px, 4px);
			transition: all 0.3s ease;
		}
	}
}
</style>
