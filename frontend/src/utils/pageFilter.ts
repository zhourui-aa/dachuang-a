/**
 * 页面显示滤镜统一处理
 * 说明：灰度 / 色弱 / 亮度 / 对比度 都作用在 body 上，必须组合成一条 filter，否则会互相覆盖。
 * 既供「布局配置抽屉」使用，也供「页面设置」页面使用，保证两处行为一致。
 */
export interface PageFilterConfig {
	isGrayscale?: boolean;
	isInvert?: boolean;
	pageBrightness?: number;
	pageContrast?: number;
}

export function applyPageFilter(config: PageFilterConfig) {
	const filters: string[] = [];
	if (config.isGrayscale) filters.push('grayscale(1)');
	if (config.isInvert) filters.push('invert(80%)');
	if (config.pageBrightness && config.pageBrightness !== 100) filters.push(`brightness(${config.pageBrightness}%)`);
	if (config.pageContrast && config.pageContrast !== 100) filters.push(`contrast(${config.pageContrast}%)`);
	document.body.style.filter = filters.join(' ');
}
