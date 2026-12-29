<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TicketStatusField from './TicketStatusField.svelte';
	import { adminListItemFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Admin/TicketStatusField',
		component: TicketStatusField,
		args: { field: { name: 'status', minScreen: 'all', sortable: false } }
	});
</script>

<Story name="Active" args={{ item: { ...adminListItemFixtures[0], status: 'active' } }} />

<Story name="Revoked" args={{ item: { ...adminListItemFixtures[0], status: 'revoked' } }} />
