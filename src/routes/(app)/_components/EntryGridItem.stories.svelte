<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGridItem from './EntryGridItem.svelte';
	import { entryFixture, entryMarksFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/EntryGridItem',
		component: EntryGridItem,
		args: { entry: entryFixture, showTicketRevoked: false }
	});
</script>

<Story name="Published">
	{#snippet template(args)}
		<div class="w-64"><EntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Draft" args={{ entry: { ...entryFixture, status: 'draft' } }}>
	{#snippet template(args)}
		<div class="w-64"><EntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Pending" args={{ entry: { ...entryFixture, status: 'pending' } }}>
	{#snippet template(args)}
		<div class="w-64"><EntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story
	name="Ticket revoked"
	args={{ entry: { ...entryFixture, ticket: { status: 'revoked' } }, showTicketRevoked: true }}
>
	{#snippet template(args)}
		<div class="w-64"><EntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story
	name="Long content"
	args={{
		entry: {
			...entryFixture,
			title: 'An extraordinarily long entry title that should be truncated or wrapped gracefully',
			user: { ...entryFixture.user, username: 'averyveryverylongusernamethatkeepsgoing' }
		}
	}}
>
	{#snippet template(args)}
		<div class="w-64"><EntryGridItem {...args} /></div>
	{/snippet}
</Story>

<Story name="Rank one and Audience Favorite" args={{ marks: entryMarksFixtures.both }}>
	{#snippet template(args)}
		<div class="w-64"><EntryGridItem {...args} /></div>
	{/snippet}
</Story>
