<template>
	<div class="page-setting-container layout-pd">
		<el-alert
			title="在这里调整页面的颜色、亮度、圆角等显示效果，修改后实时生效并自动保存，刷新浏览器仍然保留。"
			type="info"
			:closable="false"
			class="mb15"
		/>

		<el-row :gutter="15">
			<!-- 主题颜色 -->
			<el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12" class="mb15">
				<el-card shadow="hover" class="h100">
					<template #header>
						<div class="card-header">
							<el-icon><ele-Brush /></el-icon>
							<span class="ml5">主题颜色</span>
						</div>
					</template>

					<div class="setting-row">
						<div class="setting-row-label">主题色</div>
						<div class="setting-row-value">
							<el-color-picker v-model="getThemeConfig.primary" @change="onColorChange" />
						</div>
					</div>
					<div class="preset-list">
						<div
							v-for="c in state.presets"
							:key="c"
							class="preset-item"
							:style="{ background: c }"
							:class="{ 'preset-item-active': getThemeConfig.primary === c }"
							@click="onPresetColor(c)"
						></div>
					</div>

					<el-divider />

					<div class="setting-row">
						<div class="setting-row-label">页面背景色</div>
						<div class="setting-row-value">
							<el-color-picker v-model="getThemeConfig.pageBg" @change="onPageBgChange" />
						</div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">菜单背景色</div>
						<div class="setting-row-value">
							<el-color-picker v-model="getThemeConfig.menuBar" @change="onBgChange('menuBar')" />
						</div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">顶栏背景色</div>
						<div class="setting-row-value">
							<el-color-picker v-model="getThemeConfig.topBar" @change="onBgChange('topBar')" />
						</div>
					</div>
				</el-card>
			</el-col>

			<!-- 显示效果 -->
			<el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12" class="mb15">
				<el-card shadow="hover" class="h100">
					<template #header>
						<div class="card-header">
							<el-icon><ele-Sunny /></el-icon>
							<span class="ml5">显示效果</span>
						</div>
					</template>

					<div class="setting-row">
						<div class="setting-row-label">深色模式</div>
						<div class="setting-row-value">
							<el-switch v-model="getThemeConfig.isIsDark" @change="onDarkChange" />
						</div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">页面亮度</div>
						<div class="setting-row-value">
							<el-slider
								v-model="getThemeConfig.pageBrightness"
								:min="50"
								:max="150"
								:step="1"
								:format-tooltip="formatTooltip"
								class="setting-slider"
								@input="onFilterInput"
								@change="onFilterChange"
							/>
							<span class="setting-row-num">{{ getThemeConfig.pageBrightness }}%</span>
						</div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">页面对比度</div>
						<div class="setting-row-value">
							<el-slider
								v-model="getThemeConfig.pageContrast"
								:min="50"
								:max="150"
								:step="1"
								:format-tooltip="formatTooltip"
								class="setting-slider"
								@input="onFilterInput"
								@change="onFilterChange"
							/>
							<span class="setting-row-num">{{ getThemeConfig.pageContrast }}%</span>
						</div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">全局圆角</div>
						<div class="setting-row-value">
							<el-slider v-model="getThemeConfig.pageRadius" :min="0" :max="16" :step="1" class="setting-slider" @input="onRadiusChange" />
							<span class="setting-row-num">{{ getThemeConfig.pageRadius }}px</span>
						</div>
					</div>

					<el-divider />

					<div class="setting-row">
						<div class="setting-row-label">灰度模式</div>
						<div class="setting-row-value">
							<el-switch v-model="getThemeConfig.isGrayscale" @change="onFilterSwitchChange('grayscale')" />
						</div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">色弱模式</div>
						<div class="setting-row-value">
							<el-switch v-model="getThemeConfig.isInvert" @change="onFilterSwitchChange('invert')" />
						</div>
					</div>
				</el-card>
			</el-col>

			<!-- 界面显示 -->
			<el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12" class="mb15">
				<el-card shadow="hover" class="h100">
					<template #header>
						<div class="card-header">
							<el-icon><ele-Grid /></el-icon>
							<span class="ml5">界面显示</span>
						</div>
					</template>

					<div class="setting-row">
						<div class="setting-row-label">显示 Logo</div>
						<div class="setting-row-value"><el-switch v-model="getThemeConfig.isShowLogo" @change="onShowLogoChange" /></div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">显示面包屑</div>
						<div class="setting-row-value"><el-switch v-model="getThemeConfig.isBreadcrumb" @change="onThemeConfigChange" /></div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">显示标签页（TagsView）</div>
						<div class="setting-row-value"><el-switch v-model="getThemeConfig.isTagsview" @change="onThemeConfigChange" /></div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">固定 Header</div>
						<div class="setting-row-value"><el-switch v-model="getThemeConfig.isFixedHeader" @change="onFixedHeaderChange" /></div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">显示页脚</div>
						<div class="setting-row-value"><el-switch v-model="getThemeConfig.isFooter" @change="onThemeConfigChange" /></div>
					</div>
					<div class="setting-row">
						<div class="setting-row-label">开启水印</div>
						<div class="setting-row-value"><el-switch v-model="getThemeConfig.isWartermark" @change="onWartermarkChange" /></div>
					</div>
					<div v-if="getThemeConfig.isWartermark" class="setting-row">
						<div class="setting-row-label">水印文案</div>
						<div class="setting-row-value">
							<el-input v-model="getThemeConfig.wartermarkText" size="small" maxlength="20" @input="onWartermarkTextInput" />
						</div>
					</div>
				</el-card>
			</el-col>

			<!-- 操作 -->
			<el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12" class="mb15">
				<el-card shadow="hover" class="h100">
					<template #header>
						<div class="card-header">
							<el-icon><ele-Setting /></el-icon>
							<span class="ml5">操作</span>
						</div>
					</template>
					<div class="tip-text">当前配置会自动保存到浏览器本地。若要还原成初始状态，点击下方按钮。</div>
					<div class="mt15">
						<el-button type="danger" plain @click="onResetConfig">
							<el-icon><ele-RefreshLeft /></el-icon>
							<span class="ml5">恢复默认设置</span>
						</el-button>
					</div>

					<el-divider />

					<div class="preview-title">预览</div>
					<div class="preview-box">
						<el-button type="primary" size="small">主按钮</el-button>
						<el-button type="success" size="small">成功</el-button>
						<el-button type="warning" size="small">警告</el-button>
						<el-button type="danger" size="small">危险</el-button>
						<el-tag class="ml5">标签</el-tag>
						<el-progress :percentage="66" class="mt10" />
					</div>
				</el-card>
			</el-col>
		</el-row>
	</div>
</template>

<script setup lang="ts" name="pageSetting">
import { reactive, computed, onMounted, nextTick } from 'vue';
import { storeToRefs } from 'pinia';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useThemeConfig } from '/@/stores/themeConfig';
import { useChangeColor } from '/@/utils/theme';
import { applyPageFilter } from '/@/utils/pageFilter';
import { Local } from '/@/utils/storage';
import Watermark from '/@/utils/watermark';

// 定义变量内容
const storesThemeConfig = useThemeConfig();
const { themeConfig } = storeToRefs(storesThemeConfig);
const { getLightColor, getDarkColor } = useChangeColor();
const state = reactive({
	// 主题色预设
	presets: ['#409eff', '#009688', '#536dfe', '#9c27b0', '#f5222d', '#fa8c16', '#13c2c2', '#2f54eb', '#52c41a', '#303133'],
});

// 获取布局配置信息
const getThemeConfig = computed(() => themeConfig.value);

// 滑块提示格式
const formatTooltip = (v: number) => `${v}%`;

// 存储布局配置
const setLocalThemeConfig = () => {
	Local.remove('themeConfig');
	Local.set('themeConfig', getThemeConfig.value);
};
// 存储全局主题样式（html 根标签）
const setLocalThemeConfigStyle = () => {
	Local.set('themeConfigStyle', document.documentElement.style.cssText);
};
// 统一保存
const save = () => {
	setLocalThemeConfig();
	setLocalThemeConfigStyle();
};

// 1、主题色
const onColorChange = () => {
	if (!getThemeConfig.value.primary) return ElMessage.warning('主题色不能为空');
	document.documentElement.style.setProperty('--el-color-primary-dark-2', `${getDarkColor(getThemeConfig.value.primary, 0.1)}`);
	document.documentElement.style.setProperty('--el-color-primary', getThemeConfig.value.primary);
	for (let i = 1; i <= 9; i++) {
		document.documentElement.style.setProperty(`--el-color-primary-light-${i}`, `${getLightColor(getThemeConfig.value.primary, i / 10)}`);
	}
	save();
};
const onPresetColor = (color: string) => {
	getThemeConfig.value.primary = color;
	onColorChange();
};
// 2、页面背景色
const onPageBgChange = () => {
	document.documentElement.style.setProperty('--next-bg-main-color', getThemeConfig.value.pageBg);
	save();
};
// 3、菜单 / 顶栏背景色
const onBgChange = (bg: string) => {
	document.documentElement.style.setProperty(`--next-bg-${bg}`, (getThemeConfig.value as any)[bg]);
	if (bg === 'menuBar') {
		document.documentElement.style.setProperty(`--next-bg-menuBar-light-1`, getLightColor(getThemeConfig.value.menuBar, 0.05));
	}
	save();
};
// 4、全局圆角
const onRadiusChange = () => {
	document.documentElement.style.setProperty('--el-border-radius-base', `${getThemeConfig.value.pageRadius}px`);
	save();
};
// 5、深色模式
const onDarkChange = () => {
	const html = document.documentElement as HTMLElement;
	if (getThemeConfig.value.isIsDark) html.setAttribute('data-theme', 'dark');
	else html.setAttribute('data-theme', '');
	save();
};
// 6、亮度 / 对比度：拖动时实时预览
const onFilterInput = () => {
	applyPageFilter(getThemeConfig.value);
};
// 拖动结束保存
const onFilterChange = () => {
	applyPageFilter(getThemeConfig.value);
	save();
};
// 7、灰度 / 色弱（二者互斥）
const onFilterSwitchChange = (attr: string) => {
	if (attr === 'grayscale') {
		if (getThemeConfig.value.isGrayscale) getThemeConfig.value.isInvert = false;
	} else {
		if (getThemeConfig.value.isInvert) getThemeConfig.value.isGrayscale = false;
	}
	applyPageFilter(getThemeConfig.value);
	save();
};
// 8、界面显示类
const onThemeConfigChange = () => {
	save();
};
const onShowLogoChange = () => {
	getThemeConfig.value.isShowLogoChange = !getThemeConfig.value.isShowLogo;
	save();
};
const onFixedHeaderChange = () => {
	getThemeConfig.value.isFixedHeaderChange = !getThemeConfig.value.isFixedHeader;
	save();
};
// 9、水印
const onWartermarkChange = () => {
	getThemeConfig.value.isWartermark ? Watermark.set(getThemeConfig.value.wartermarkText) : Watermark.del();
	save();
};
const onWartermarkTextInput = (val: string) => {
	getThemeConfig.value.wartermarkText = val.replace(/\s+/g, '');
	if (getThemeConfig.value.wartermarkText === '') return false;
	if (getThemeConfig.value.isWartermark) Watermark.set(getThemeConfig.value.wartermarkText);
	save();
};
// 10、恢复默认
const onResetConfig = () => {
	ElMessageBox.confirm('确定要恢复所有页面设置为默认吗？当前的颜色、亮度、圆角等自定义配置将被清除。', '恢复默认', {
		confirmButtonText: '恢复默认',
		cancelButtonText: '取消',
		type: 'warning',
	})
		.then(() => {
			// 1、重置主题配置到初始默认值
			storesThemeConfig.$reset();
			// 2、清除本地缓存的布局配置
			Local.remove('themeConfig');
			Local.remove('themeConfigStyle');
			Local.remove('oldLayout');
			// 3、清除已应用到根节点 / body 的内联样式
			document.documentElement.style.cssText = '';
			document.documentElement.removeAttribute('data-theme');
			document.body.style.filter = '';
			Watermark.del();
			// 4、重新加载，让默认样式完全生效
			ElMessage.success('已恢复默认设置');
			setTimeout(() => window.location.reload(), 300);
		})
		.catch(() => {});
};

// 初始化：应用一遍当前配置，保证与已保存配置一致
const initStyle = () => {
	onColorChange();
	onPageBgChange();
	onRadiusChange();
	applyPageFilter(getThemeConfig.value);
	if (getThemeConfig.value.isWartermark) Watermark.set(getThemeConfig.value.wartermarkText);
};

onMounted(() => {
	nextTick(() => {
		initStyle();
	});
});
</script>

<style scoped lang="scss">
.page-setting-container {
	.card-header {
		display: flex;
		align-items: center;
		font-weight: bold;
	}
	.setting-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 0;
		&-label {
			color: var(--el-text-color-primary);
		}
		&-value {
			display: flex;
			align-items: center;
		}
		&-num {
			display: inline-block;
			width: 46px;
			text-align: right;
			color: var(--el-text-color-secondary);
		}
	}
	.setting-slider {
		width: 170px;
		margin-right: 6px;
	}
	.preset-list {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 10px;
		.preset-item {
			width: 24px;
			height: 24px;
			border-radius: 4px;
			cursor: pointer;
			border: 2px solid transparent;
			transition: all 0.2s ease;
			&:hover {
				transform: scale(1.1);
			}
			&-active {
				border-color: var(--el-color-primary);
				box-shadow: 0 0 0 2px var(--el-color-primary-light-7);
			}
		}
	}
	.tip-text {
		color: var(--el-text-color-secondary);
		font-size: 13px;
		line-height: 1.8;
	}
	.preview-title {
		font-weight: bold;
		margin-bottom: 10px;
	}
	.preview-box {
		padding: 15px;
		border-radius: 4px;
		background: var(--next-bg-main-color);
	}
}
</style>
