<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import StatusFilter from './StatusFilter.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Tickets/StatusFilter',
		component: StatusFilter
	});
</script>

<Story name="All" />

<Story
	name="Revoked"
	parameters={{
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/admin/tickets?status=revoked') } }
		}
	}}
/>
