<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntityList from './EntityList.svelte';
	import { adminListItemFixtures } from '#lib/fixtures';
	import { PencilIcon } from '@lucide/svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntityList',
		component: EntityList,
		args: {
			items: adminListItemFixtures,
			actions: [{ label: 'Edit', icon: PencilIcon, href: '/admin/tickets/1' }],
			fields: [
				{ name: 'name', minScreen: 'all', sortable: true },
				{ name: 'email', minScreen: 'md', sortable: false },
				{ name: 'createdAt', minScreen: 'all', sortable: true }
			]
		}
	});
</script>

<Story name="Default" />

<Story name="Empty" args={{ items: [] }} />

<Story name="Inferred fields" args={{ fields: [] }} />

<Story
	name="With thumbnails"
	args={{
		items: adminListItemFixtures.map((item) => ({
			...item,
			thumbnailUrl: 'https://placehold.co/80x80'
		}))
	}}
/>

<Story name="Paginated" args={{ pagination: { page: 2, perPage: 2, count: 8 } }} />
