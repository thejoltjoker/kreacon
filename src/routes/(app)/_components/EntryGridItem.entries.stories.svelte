<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGridItem from './EntryGridItem.svelte';
	import { entryGridFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/EntryGridItem',
		component: EntryGridItem,
		args: { entry: entryGridFixture, showTicketRevoked: false }
	});
</script>

{#snippet frame(args: Parameters<typeof EntryGridItem>[1])}
	<div class="w-[320px]">
		<EntryGridItem {...args} />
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

<Story
	name="Ticket revoked"
	args={{
		entry: { ...entryGridFixture, ticket: { status: 'revoked' } },
		showTicketRevoked: true
	}}
>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story
	name="Long content"
	args={{
		entry: {
			...entryGridFixture,
			title: 'An exceptionally long entry title that wraps across several lines in the card',
			user: { ...entryGridFixture.user, username: 'a_really_long_username_here' }
		}
	}}
>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>
