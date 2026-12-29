<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import BrowseEntryGridItem from './BrowseEntryGridItem.svelte';
	import { entryFixture, entryFixtures, entryMarksFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/BrowseEntryGridItem',
		component: BrowseEntryGridItem,
		args: { entry: entryFixture, viewerId: undefined }
	});
</script>

<Story name="Published">
	{#snippet template(args)}
		<div class="w-64"><BrowseEntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Draft" args={{ entry: { ...entryFixture, status: 'draft' } }}>
	{#snippet template(args)}
		<div class="w-64"><BrowseEntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Pending" args={{ entry: { ...entryFixture, status: 'pending' } }}>
	{#snippet template(args)}
		<div class="w-64"><BrowseEntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Rejected" args={{ entry: { ...entryFixture, status: 'rejected' } }}>
	{#snippet template(args)}
		<div class="w-64"><BrowseEntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Video category" args={{ entry: { ...entryFixtures[1], preview: { url: '' } } }}>
	{#snippet template(args)}
		<div class="w-64"><BrowseEntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story
	name="Ticket revoked, owner view"
	args={{
		entry: { ...entryFixture, ticket: { status: 'revoked' } },
		viewerId: entryFixture.userId
	}}
>
	{#snippet template(args)}
		<div class="w-64"><BrowseEntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Rank one and Audience Favorite" args={{ marks: entryMarksFixtures.both }}>
	{#snippet template(args)}
		<div class="w-64"><BrowseEntryGridItem {...args} /></div>
	{/snippet}
</Story>
