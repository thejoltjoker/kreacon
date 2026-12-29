import { defineConfig } from '@playwright/test';
export default defineConfig({
	webServer: {
		command: 'cross-env NODE_ENV=production npm run build && vite preview --port 4399',
		port: 4399,
		reuseExistingServer: false,
		timeout: 300000
	},
	use: { baseURL: 'http://localhost:4399' },
	testMatch: '**/**/*.e2e.ts',
	timeout: 60000,
	workers: 1
});
