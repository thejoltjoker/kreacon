<script lang="ts">
	import { t } from '#lib/i18n';
	import type { EntryMarks } from '#lib/results/entryMarks';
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

<div class="left-sm top-sm gap-xs pointer-events-auto absolute z-30 flex">
	{#if rankOneLabel}
		<span
			class="bg-primary-500 inline-flex size-8 items-center justify-center rounded-full text-black"
			title={rankOneLabel}
			aria-label={rankOneLabel}
			data-testid="entry-mark-rank-one"
		>
			<TrophyIcon class="size-4" />
		</span>
	{/if}
	{#if favoriteLabel}
		<span
			class="bg-tertiary inline-flex size-8 items-center justify-center rounded-full text-black"
			title={favoriteLabel}
			aria-label={favoriteLabel}
			data-testid="entry-mark-audience-favorite"
		>
			<StarIcon class="size-4" />
		</span>
	{/if}
</div>
