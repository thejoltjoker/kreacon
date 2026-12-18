<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGrid from './EntryGrid.svelte';
	import { entryFixture, entryFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/EntryGrid',
		component: EntryGrid,
		args: { entries: entryFixtures, variant: 'default', showTicketRevoked: false },
		argTypes: { variant: { control: 'select', options: ['default', 'browse'] } },
		parameters: { layout: 'padded' }
	});
</script>

<Story name="Default" />

<Story name="Browse" args={{ variant: 'browse' }} />

<Story
	name="Ticket revoked, owner view"
	args={{
		variant: 'browse',
		viewerId: entryFixture.userId,
		showTicketRevoked: true,
		entries: [{ ...entryFixture, ticket: { status: 'revoked' } }, ...entryFixtures.slice(1, 3)]
	}}
/>

<Story name="Empty" args={{ entries: [] }} />
