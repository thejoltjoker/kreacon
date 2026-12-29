<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import type { ComponentProps } from 'svelte';
	import RankedEntryThumb from './RankedEntryThumb.svelte';
	import { resultEntryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/RankedEntryThumb',
		component: RankedEntryThumb,
		parameters: { docs: { story: { height: '160px' } } },
		args: { entry: resultEntryFixture, rank: 1 }
	});
</script>

{#snippet template(args: ComponentProps<typeof RankedEntryThumb>)}
	<ul class="w-32"><RankedEntryThumb {...args} /></ul>
{/snippet}

<Story name="Ranked" {template} />

<Story name="Unranked" args={{ rank: null }} {template} />
