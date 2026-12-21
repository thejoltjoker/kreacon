<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntityListField from './EntityListField.svelte';
	import { adminListItemFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntityListField',
		component: EntityListField,
		args: {
			field: { name: 'name', minScreen: 'all', sortable: false },
			item: adminListItemFixtures[0]
		}
	});
</script>

<Story name="Text" />

<Story name="Date" args={{ field: { name: 'createdAt', minScreen: 'all', sortable: false } }} />

<Story name="Id" args={{ field: { name: 'id', minScreen: 'all', sortable: false } }} />

<Story
	name="Long content"
	args={{ item: { ...adminListItemFixtures[0], name: 'a-very-long-username-'.repeat(8) } }}
/>
