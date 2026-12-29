<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntityListRow from './EntityListRow.svelte';
	import { adminListItemFixtures } from '#lib/fixtures';
	import { PencilIcon } from '@lucide/svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntityListRow',
		component: EntityListRow,
		args: {
			item: adminListItemFixtures[0],
			hasThumbnail: false,
			actions: [{ label: 'Edit', icon: PencilIcon, href: '/admin/tickets/1' }],
			fieldsToRender: [
				{ name: 'name', minScreen: 'all', sortable: true },
				{ name: 'email', minScreen: 'md', sortable: false },
				{ name: 'createdAt', minScreen: 'all', sortable: true }
			]
		}
	});
</script>

<Story name="Default" />

<Story
	name="With thumbnail"
	args={{
		hasThumbnail: true,
		item: { ...adminListItemFixtures[0], thumbnailUrl: 'https://placehold.co/80x80' }
	}}
/>

<Story
	name="Long content"
	args={{
		item: { ...adminListItemFixtures[0], email: 'long.address.'.repeat(10) + '@example.com' }
	}}
/>
