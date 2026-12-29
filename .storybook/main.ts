import type { StorybookConfig } from '@storybook/sveltekit';

const isSentryPlugin = (plugin: unknown): boolean =>
	Array.isArray(plugin)
		? plugin.some(isSentryPlugin)
		: typeof plugin === 'object' &&
			plugin !== null &&
			'name' in plugin &&
			typeof plugin.name === 'string' &&
			plugin.name.startsWith('sentry');

const config: StorybookConfig = {
	stories: ['../src/**/*.stories.svelte'],
	addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
	framework: '@storybook/sveltekit',
	async viteFinal(config) {
		config.plugins = (config.plugins ?? []).filter((plugin) => !isSentryPlugin(plugin));
		return config;
	}
};

export default config;
