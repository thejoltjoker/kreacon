<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryStatusField from './EntryStatusField.svelte';
	import { adminListItemFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntryStatusField',
		component: EntryStatusField,
		args: { field: { name: 'status', minScreen: 'all', sortable: false } }
	});
</script>

<Story name="Draft" args={{ item: { ...adminListItemFixtures[0], status: 'draft' } }} />

<Story name="Pending" args={{ item: { ...adminListItemFixtures[0], status: 'pending' } }} />

<Story name="Published" args={{ item: { ...adminListItemFixtures[0], status: 'published' } }} />

<Story name="Rejected" args={{ item: { ...adminListItemFixtures[0], status: 'rejected' } }} />
