<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGrid from './EntryGrid.svelte';
	import { entryGridFixtures, userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/EntryGrid',
		component: EntryGrid,
		parameters: { layout: 'padded' },
		args: {
			entries: entryGridFixtures,
			variant: 'default',
			class: 'grid-cols-entries gap-sm grid w-full'
		},
		argTypes: { variant: { control: 'select', options: ['default', 'browse'] } }
	});

	const withStatuses = [
		{ ...entryGridFixtures[0], status: 'published' as const },
		{ ...entryGridFixtures[1], status: 'draft' as const },
		{ ...entryGridFixtures[2], status: 'pending' as const },
		{ ...entryGridFixtures[3], status: 'rejected' as const }
	];
</script>

<Story name="Default" />

<Story name="Browse" args={{ variant: 'browse' }} />

<Story name="Statuses" args={{ entries: withStatuses }} />

<Story name="Browse statuses" args={{ entries: withStatuses, variant: 'browse' }} />

<Story
	name="Ticket revoked"
	args={{
		entries: entryGridFixtures.map((entry) => ({
			...entry,
			ticket: { status: 'revoked' as const }
		})),
		showTicketRevoked: true
	}}
/>

<Story
	name="Browse ticket revoked (owner)"
	args={{
		entries: entryGridFixtures.map((entry) => ({
			...entry,
			ticket: { status: 'revoked' as const }
		})),
		variant: 'browse',
		viewerId: userFixture.id
	}}
/>

<Story name="Empty" args={{ entries: [] }} />
