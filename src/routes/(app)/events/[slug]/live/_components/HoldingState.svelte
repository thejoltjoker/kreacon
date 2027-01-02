<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import { t } from '#lib/i18n';
	import type { ViewerNotice as Notice } from '#lib/live/companion';
	import type { OnAirState } from '#lib/screening/onAir';
	import PreShowChecklist from './PreShowChecklist.svelte';
	import ViewerNotice from './ViewerNotice.svelte';

	type Holding = Exclude<OnAirState, { kind: 'entry' }>;

	let {
		state,
		categoryTotal,
		checks,
		notice,
		votedCount,
		closesLabel,
		returnTo,
		onAddTicket
	}: {
		state: Holding;
		categoryTotal: number;
		checks: { signedIn: boolean; verified: boolean; ticket: boolean };
		notice: Notice | null;
		votedCount: number;
		closesLabel: string;
		returnTo: string;
		onAddTicket: () => void;
	} = $props();

	const eyebrow = 'text-secondary text-sm font-bold tracking-widest uppercase';
</script>

<div class="gap-xl flex flex-col items-center py-8 text-center" data-testid="live-{state.kind}">
	{#if state.kind === 'pre-show'}
		<p class={eyebrow}>{$t('The Screening starts soon')}</p>
		<h1 class="text-4xl font-bold">{$t('Get ready to vote')}</h1>
		<PreShowChecklist {checks} {notice} {returnTo} {onAddTicket} />
	{:else if state.kind === 'category'}
		<p class={eyebrow}>{$t('Up next')}</p>
		<h1 class="text-4xl font-bold">{state.name}</h1>
		<p class="text-shade-300">
			{$t('Category')}
			{state.n}
			{$t('of')}
			{categoryTotal || state.total}
		</p>
	{:else if state.kind === 'outro'}
		<p class={eyebrow}>{$t("That's the Screening")}</p>
		<h1 class="text-4xl font-bold">{$t('Voting is open')}</h1>
		<p class="text-shade-300">
			{$t("You've voted for")}
			{votedCount}
			{votedCount === 1 ? $t('Entry') : $t('Entries')}.
			{#if closesLabel}{$t('Voting closes')} {closesLabel}.{/if}
		</p>
		{#if notice}
			<div class="w-full text-left">
				<ViewerNotice {notice} {returnTo} {onAddTicket} />
			</div>
		{/if}
	{:else}
		<h1 class="text-3xl font-bold">{$t('No Screening playing')}</h1>
		<p class="text-shade-300">
			{$t('When the Screening starts, this page follows the big screen.')}
		</p>
		<Button href="/entries">{$t('Browse the gallery')}</Button>
	{/if}
</div>
