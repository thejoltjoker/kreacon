<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import SortBySelect from './SortBySelect.svelte';

	const items = [
		{ value: 'newest', label: 'Newest' },
		{ value: 'oldest', label: 'Oldest' },
		{ value: 'popular', label: 'Most popular' }
	];

	const { Story } = defineMeta({
		title: 'Routes/App/SortBySelect',
		component: SortBySelect,
		args: { items }
	});
</script>

<Story name="Default" />

<Story name="Sorted by oldest" beforeEach={mockPage({ url: '/entries?sortBy=oldest' })} />

<Story
	name="With disabled option"
	args={{ items: [...items, { value: 'trending', label: 'Trending', disabled: true }] }}
/>
