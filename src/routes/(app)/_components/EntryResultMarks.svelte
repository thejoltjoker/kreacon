<script lang="ts">
	import { t } from '#lib/i18n';
	import type { EntryMarks } from '#lib/results/entryMarks';
	import Tooltip from '#lib/components/Tooltip.svelte';
	import { StarIcon, TrophyIcon } from '@lucide/svelte';

	interface Props {
		marks: EntryMarks;
	}

	let { marks }: Props = $props();

	const atEvent = (eventName?: string) => (eventName ? ` @ ${eventName}` : '');

	let rankOneLabel = $derived(
		marks.rankOne
			? `${$t('#1 in')} ${marks.rankOne.categoryName}${atEvent(marks.rankOne.eventName)}`
			: undefined
	);
	let favoriteLabel = $derived(
		marks.audienceFavorite
			? `${$t('Audience Favorite')}${atEvent(marks.audienceFavorite.eventName)}`
			: undefined
	);

	const cutout =
		'rounded-full not-last:[mask-image:radial-gradient(circle_at_40px_50%,transparent_18px,black_18.5px)]';
</script>

<div class="right-sm top-sm p-xs pointer-events-auto absolute z-30 flex -space-x-2">
	{#if rankOneLabel}
		<Tooltip triggerProps={{ 'aria-label': rankOneLabel, class: cutout }}>
			{#snippet trigger()}
				<span
					class="text-primary inline-flex size-8 items-center justify-center rounded-full bg-black/75 backdrop-blur"
					data-testid="entry-mark-rank-one"
				>
					<TrophyIcon class="size-4" aria-hidden="true" />
				</span>
			{/snippet}
			{rankOneLabel}
		</Tooltip>
	{/if}
	{#if favoriteLabel}
		<Tooltip triggerProps={{ 'aria-label': favoriteLabel, class: cutout }}>
			{#snippet trigger()}
				<span
					class="text-secondary inline-flex size-8 items-center justify-center rounded-full bg-black/75 backdrop-blur"
					data-testid="entry-mark-audience-favorite"
				>
					<StarIcon class="size-4" aria-hidden="true" />
				</span>
			{/snippet}
			{favoriteLabel}
		</Tooltip>
	{/if}
</div>
