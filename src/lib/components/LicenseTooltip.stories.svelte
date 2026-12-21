<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import LicenseTooltip from './LicenseTooltip.svelte';

	const { Story } = defineMeta({
		title: 'Components/LicenseTooltip',
		component: LicenseTooltip,
		args: { license: 'cc-by' },
		argTypes: {
			license: {
				control: 'select',
				options: ['cc-by', 'cc-by-sa', 'cc-by-nc', 'cc-by-nc-sa', 'cc-by-nd', 'cc-by-nc-nd', 'cc0']
			}
		}
	});
</script>

<Story name="Default" />

<Story name="Public domain" args={{ license: 'cc0' }} />
