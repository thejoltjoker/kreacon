import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command:
			'cross-env NODE_ENV=production npm run build && cross-env E2E_FORGE_CLIENT_IP=true CHECK_IN_CACHE_TTL_MS=0 npm run preview',
		port: 4173,
		reuseExistingServer: !process.env.CI
	},
	reporter: [['list'], ['html']],
	use: {
		trace: 'retain-on-failure',
		baseURL: 'http://localhost:4173'
	},
	testMatch: '**/**/*.e2e.ts',
	testIgnore: ['.claude/**'],
	timeout: 30000,
	workers: process.env.CI || process.env.E2E_CI_WORKERS ? 2 : undefined
});
