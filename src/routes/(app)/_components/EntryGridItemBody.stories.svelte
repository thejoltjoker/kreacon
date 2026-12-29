<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGridItemBody from './EntryGridItemBody.svelte';
	import Badge from '#lib/components/Badge.svelte';
	import { entryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/EntryGridItemBody',
		component: EntryGridItemBody,
		args: { entry: entryFixture }
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<div class="bg-shade-800 grid h-64 w-64">
			<EntryGridItemBody {...args} />
		</div>
	{/snippet}
</Story>

<Story name="With badge">
	{#snippet template(args)}
		<div class="bg-shade-800 grid h-64 w-64">
			<EntryGridItemBody {...args}>
				{#snippet badge()}
					<div class="right-sm top-sm absolute">
						<Badge variant="tertiary">PENDING</Badge>
					</div>
				{/snippet}
			</EntryGridItemBody>
		</div>
	{/snippet}
</Story>
