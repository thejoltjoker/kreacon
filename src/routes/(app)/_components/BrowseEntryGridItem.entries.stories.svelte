<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import BrowseEntryGridItem from './BrowseEntryGridItem.svelte';
	import { entryGridFixture, userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/BrowseEntryGridItem',
		component: BrowseEntryGridItem,
		args: { entry: entryGridFixture }
	});
</script>

{#snippet frame(args: Parameters<typeof BrowseEntryGridItem>[1])}
	<div class="w-[320px]">
		<BrowseEntryGridItem {...args} />
	</div>
{/snippet}

<Story name="Published">
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story name="Draft" args={{ entry: { ...entryGridFixture, status: 'draft' } }}>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story name="Pending" args={{ entry: { ...entryGridFixture, status: 'pending' } }}>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story name="Rejected" args={{ entry: { ...entryGridFixture, status: 'rejected' } }}>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story
	name="Ticket revoked"
	args={{
		entry: { ...entryGridFixture, ticket: { status: 'revoked' } },
		viewerId: userFixture.id
	}}
>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story
	name="Audio category"
	args={{
		entry: { ...entryGridFixture, category: { name: 'Chiptune', mediaType: 'audio' } }
	}}
>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>
