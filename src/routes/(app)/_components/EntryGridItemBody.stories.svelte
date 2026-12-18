<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGridItemBody from './EntryGridItemBody.svelte';
	import { entryGridFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/EntryGridItemBody',
		component: EntryGridItemBody,
		args: { entry: entryGridFixture }
	});
</script>

{#snippet frame(args: Parameters<typeof EntryGridItemBody>[1])}
	<div class="group bg-shade-800 grid h-[320px] w-[320px] rounded-md">
		<EntryGridItemBody {...args} />
	</div>
{/snippet}

{#snippet statusBadge()}
	<div class="right-sm top-sm absolute text-sm font-bold">PENDING</div>
{/snippet}

<Story name="Default">
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>

<Story name="With badge" args={{ badge: statusBadge }}>
	{#snippet template(args)}
		{@render frame(args)}
	{/snippet}
</Story>
