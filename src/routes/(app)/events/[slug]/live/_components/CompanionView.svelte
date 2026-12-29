<script lang="ts">
	import {
		previousEntries,
		viewerAccess,
		type CompanionEntry,
		type VoteTicket
	} from '#lib/live/companion';
	import type { LiveStatus } from '#lib/live/liveClient';
	import type { OnAirState } from '#lib/screening/onAir';
	import ConnectionPill from './ConnectionPill.svelte';
	import HoldingState from './HoldingState.svelte';
	import OnScreenEntry from './OnScreenEntry.svelte';
	import PreviousEntries from './PreviousEntries.svelte';

	type Props = {
		eventName: string;
		status: LiveStatus;
		onAir: OnAirState;
		entries: CompanionEntry[];
		categoryTotal: number;
		viewer: { signedIn: boolean; verified: boolean; voteTicket: VoteTicket; votingOpen: boolean };
		votedEntryIds: string[];
		reactions: Record<string, string>;
		closesLabel: string;
		returnTo: string;
		onvote: (entryId: string, voted: boolean) => void;
		onreact: (entryId: string, emoji: string) => void;
		onAddTicket: () => void;
	};

	let {
		eventName,
		status,
		onAir,
		entries,
		categoryTotal,
		viewer,
		votedEntryIds,
		reactions,
		closesLabel,
		returnTo,
		onvote,
		onreact,
		onAddTicket
	}: Props = $props();

	const offline = $derived(status === 'offline');
	const access = $derived(viewerAccess(viewer));
	const canVote = $derived(access.canVote && !offline);
	const canReact = $derived(access.canReact && !offline);
	const current = $derived(
		onAir.kind === 'entry' ? entries.find((entry) => entry.id === onAir.entryId) : undefined
	);
	const holding = $derived<Exclude<OnAirState, { kind: 'entry' }>>(
		onAir.kind === 'entry' ? { kind: 'pre-show' } : onAir
	);
	const previous = $derived(previousEntries(entries, onAir));
	const showingAll = $derived(onAir.kind === 'outro' || onAir.kind === 'off');
	const voted = $derived(new Set(votedEntryIds));
	const checks = $derived({
		signedIn: viewer.signedIn,
		verified: viewer.verified,
		ticket: viewer.signedIn && viewer.voteTicket === 'allowed'
	});
</script>

<div class="gap-xl flex flex-col" data-testid="companion">
	<div class="pt-md flex items-center justify-between">
		<p class="font-bold">{eventName}</p>
		<ConnectionPill {status} />
	</div>

	{#if current}
		{#key current.id}
			<OnScreenEntry
				entry={current}
				notice={access.notice}
				showVote={access.canVote}
				{canVote}
				{canReact}
				voted={voted.has(current.id)}
				latest={reactions[current.id]}
				{returnTo}
				onvote={() => onvote(current.id, !voted.has(current.id))}
				onreact={(emoji) => onreact(current.id, emoji)}
				{onAddTicket}
			/>
		{/key}
	{:else}
		<HoldingState
			state={holding}
			{categoryTotal}
			{checks}
			notice={access.notice}
			votedCount={votedEntryIds.length}
			{closesLabel}
			{returnTo}
			{onAddTicket}
		/>
	{/if}

	{#if previous.length > 0}
		<PreviousEntries
			entries={previous}
			{showingAll}
			{reactions}
			{voted}
			canVote={access.canVote}
			disabled={offline}
			{onvote}
		/>
	{/if}
</div>
