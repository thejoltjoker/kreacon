<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import TextFilter from './TextFilter.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/TextFilter',
		component: TextFilter
	});
</script>

<Story name="Empty" />

<Story name="With query" beforeEach={mockPage({ url: '/entries?q=pixel+art' })} />
