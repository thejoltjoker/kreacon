<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGridItemMeta from './EntryGridItemMeta.svelte';
	import { entryAuthorFixture, entryGridFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/EntryGridItemMeta',
		component: EntryGridItemMeta,
		args: {
			username: entryAuthorFixture.username,
			avatarUrl: entryAuthorFixture.avatar?.url ?? '',
			title: entryGridFixture.title,
			categoryName: entryGridFixture.category.name
		}
	});
</script>

{#snippet frame(args: Parameters<typeof EntryGridItemMeta>[1])}
	<div class="group bg-shade-800 p-sm w-[320px] rounded-md">
		<EntryGridItemMeta {...args} />
	</div>
{/snippet}

<Story name="Default">
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story name="Without avatar" args={{ avatarUrl: '' }}>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story
	name="Long content"
	args={{
		title: 'An exceptionally long entry title that wraps across several lines in the card',
		categoryName: 'A very long category name that does not fit on one line'
	}}
>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>
