<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntityListActions from './EntityListActions.svelte';
	import { adminListItemFixtures } from '#lib/fixtures';
	import { PencilIcon, TrashIcon } from '@lucide/svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntityListActions',
		component: EntityListActions,
		args: {
			item: adminListItemFixtures[0],
			open: true,
			actions: [
				{ label: 'Edit', icon: PencilIcon, href: '/admin/tickets/1' },
				{ label: 'Delete', icon: TrashIcon, onClick: () => {} }
			]
		}
	});
</script>

<Story name="Default" />

<Story name="Closed" args={{ open: false }} />

<Story name="Empty" args={{ actions: [] }} />

<Story
	name="Dynamic labels and hidden"
	args={{
		item: adminListItemFixtures[1],
		actions: [
			{
				label: (item: { status: string }) => (item.status === 'revoked' ? 'Restore' : 'Revoke'),
				icon: PencilIcon,
				onClick: () => {}
			},
			{
				label: 'Delete',
				icon: TrashIcon,
				isHidden: (item: { status: string }) => item.status === 'revoked'
			}
		]
	}}
/>
