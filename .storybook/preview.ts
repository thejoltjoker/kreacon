import type { Preview } from '@storybook/sveltekit';
import { locale, waitLocale } from 'svelte-i18n';
import { defaultLocale } from '../src/lib/i18n/locales';
import '../src/lib/i18n';
import '../src/app.css';

const preview: Preview = {
	tags: ['autodocs'],
	loaders: [
		async (context) => {
			await locale.set(context.globals.locale ?? defaultLocale);
			await waitLocale();
		}
	],
	globalTypes: {
		locale: {
			description: 'Locale',
			toolbar: {
				icon: 'globe',
				items: [
					{ value: 'en', title: 'English' },
					{ value: 'sv', title: 'Svenska' }
				],
				dynamicTitle: true
			}
		}
	},
	initialGlobals: { locale: defaultLocale },
	parameters: {
		layout: 'centered',
		a11y: { test: 'todo' },
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/') } }
		}
	}
};

export default preview;
