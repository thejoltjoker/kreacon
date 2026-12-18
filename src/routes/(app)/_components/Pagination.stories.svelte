<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Pagination from './Pagination.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/Pagination',
		component: Pagination,
		args: { count: 120, perPage: 12 }
	});

	const atPage = (pageNumber: number) => ({
		sveltekit_experimental: {
			stores: { page: { url: new URL(`http://localhost/entries?page=${pageNumber}`) } }
		}
	});
</script>

<Story name="First page" parameters={atPage(1)} />

<Story name="Middle page" parameters={atPage(5)} />

<Story name="Last page" parameters={atPage(10)} />

<Story name="Single page" args={{ count: 8, perPage: 12 }} />
