<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Divider from './Divider.svelte';

	const { Story } = defineMeta({
		title: 'Components/Divider',
		component: Divider,
		args: { variant: 'default' },
		argTypes: { variant: { control: 'select', options: ['default', 'white', 'invisible'] } },
		parameters: { layout: 'padded' }
	});
</script>

<Story name="Default" />

<Story name="White" args={{ variant: 'white' }} />

<Story name="With label" asChild>
	<Divider>or</Divider>
</Story>
