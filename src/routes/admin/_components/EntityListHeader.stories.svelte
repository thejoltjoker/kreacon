<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntityListHeader from './EntityListHeader.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntityListHeader',
		component: EntityListHeader,
		args: {
			hasThumbnail: false,
			handleSortByChange: () => {},
			fieldsToRender: [
				{ name: 'name', minScreen: 'all', sortable: true },
				{ name: 'email', minScreen: 'md', sortable: false },
				{ name: 'createdAt', minScreen: 'all', sortable: true }
			]
		}
	});
</script>

<Story name="Default" />

<Story name="With thumbnail" args={{ hasThumbnail: true }} />
