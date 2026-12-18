<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import StatusFilter from './StatusFilter.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Tickets/StatusFilter',
		component: StatusFilter
	});
</script>

<Story name="All" />

<Story name="Revoked" beforeEach={mockPage({ url: '/admin/tickets?status=revoked' })} />
