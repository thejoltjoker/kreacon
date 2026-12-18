<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntityListHeaderField from './EntityListHeaderField.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntityListHeaderField',
		component: EntityListHeaderField,
		args: {
			field: { name: 'createdAt', minScreen: 'all', sortable: true },
			handleSortByChange: () => {}
		}
	});
</script>

<Story name="Sortable" />

<Story name="Not sortable" args={{ field: { name: 'email', minScreen: 'all', sortable: false } }} />
