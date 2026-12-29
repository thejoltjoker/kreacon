<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import Pagination from './Pagination.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/Pagination',
		component: Pagination,
		args: { count: 120, perPage: 12 }
	});

	const atPage = (pageNumber: number) => mockPage({ url: `/entries?page=${pageNumber}` });
</script>

<Story name="First page" beforeEach={atPage(1)} />

<Story name="Middle page" beforeEach={atPage(5)} />

<Story name="Last page" beforeEach={atPage(10)} />

<Story name="Single page" args={{ count: 8, perPage: 12 }} />
