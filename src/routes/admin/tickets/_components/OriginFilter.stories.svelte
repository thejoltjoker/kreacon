<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import OriginFilter from './OriginFilter.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Tickets/OriginFilter',
		component: OriginFilter
	});
</script>

<Story name="All" />

<Story name="Issued" beforeEach={mockPage({ url: '/admin/tickets?origin=issue' })} />
