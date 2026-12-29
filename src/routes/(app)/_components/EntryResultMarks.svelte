<script lang="ts">
	import { t } from '#lib/i18n';
	import type { EntryMarks } from '#lib/results/entryMarks';
	import Tooltip from '#lib/components/Tooltip.svelte';
	import { StarIcon, TrophyIcon } from '@lucide/svelte';

	interface Props {
		marks: EntryMarks;
	}

	let { marks }: Props = $props();

	let rankOneLabel = $derived(
		marks.rankOne
			? `${$t('#1 in')} ${marks.rankOne.categoryName} @ ${marks.rankOne.eventName}`
			: undefined
	);
	let favoriteLabel = $derived(
		marks.audienceFavorite
			? `${$t('Audience Favorite')} @ ${marks.audienceFavorite.eventName}`
			: undefined
	);
</script>

<div class="right-sm top-sm gap-xs pointer-events-auto absolute z-30 flex flex-col">
	{#if rankOneLabel}
		<Tooltip triggerProps={{ 'aria-label': rankOneLabel, class: 'rounded-full' }}>
			{#snippet trigger()}
				<span
					class="bg-primary inline-flex size-8 items-center justify-center rounded-full text-white"
					data-testid="entry-mark-rank-one"
				>
					<TrophyIcon class="size-4" aria-hidden="true" />
				</span>
			{/snippet}
			{rankOneLabel}
		</Tooltip>
	{/if}
	{#if favoriteLabel}
		<Tooltip triggerProps={{ 'aria-label': favoriteLabel, class: 'rounded-full' }}>
			{#snippet trigger()}
				<span
					class="bg-tertiary inline-flex size-8 items-center justify-center rounded-full text-black"
					data-testid="entry-mark-audience-favorite"
				>
					<StarIcon class="size-4" aria-hidden="true" />
				</span>
			{/snippet}
			{favoriteLabel}
		</Tooltip>
	{/if}
</div>
