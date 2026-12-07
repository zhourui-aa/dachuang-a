import { ConfigEnv, UserConfig, loadEnv, defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueSetupExtend from 'vite-plugin-vue-setup-extend';
import path from 'path';

export default defineConfig(({ mode }: ConfigEnv): UserConfig => {
	const env = loadEnv(mode, process.cwd());
	return {
		resolve: {
			alias: {
				'/@': path.resolve(__dirname, './src'),
			},
		},
		plugins: [vue(), vueSetupExtend()],
		define: {
			__VUE_I18N_FULL_INSTALL__: true,
			__VUE_I18N_LEGACY_API__: false,
			__INTLIFY_PROD_DEVTOOLS__: false,
			__NEXT_NAME__: JSON.stringify('gdcit'),
			__NEXT_VERSION__: JSON.stringify('1.0.0'),
		},
		server: {
			host: '0.0.0.0',
			port: env.VITE_PORT as unknown as number,
			open: env.VITE_OPEN,
			proxy: {
				[env.VITE_PROXY]: {
					target: env.VITE_API_URL,
					changeOrigin: true,
					rewrite: (path: string) => path.replace(new RegExp('^' + env.VITE_PROXY), ''),
				},
			},
		},
		build: {
			chunkSizeWarningLimit: 1500,
			rollupOptions: {
				output: {
					chunkFileNames: 'assets/js/[name]-[hash].js',
					entryFileNames: 'assets/js/[name]-[hash].js',
					assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
				},
			},
		},
	};
});
