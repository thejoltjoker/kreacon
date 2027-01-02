<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { createLiveClient, type LiveStatus } from '#lib/live/liveClient';
	import { parseOnAirState, type OnAirState } from '#lib/screening/onAir';
	import { onMount } from 'svelte';
	import TicketDialog from '../../../profile/_components/TicketDialog.svelte';
	import CheckInDialog from './_components/CheckInDialog.svelte';
	import CompanionView from './_components/CompanionView.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const slug = $derived(page.params.slug);
	let status = $state<LiveStatus>('live');
	let heard = $state<OnAirState | null>(null);
	let votedOverride = $state<string[] | null>(null);
	let reactionsOverride = $state<Record<string, string> | null>(null);
	let votingClosed = $state(false);
	let ticketOpen = $state(false);
	let checkInOpen = $state(true);
	let mounted = $state(false);

	const onAir = $derived(heard ?? data.onAir);
	const votedEntryIds = $derived(votedOverride ?? data.viewer.votedEntryIds);
	const reactions = $derived(reactionsOverride ?? data.viewer.reactions);

	const closesLabel = $derived(
		mounted
			? new Date(data.event.votingCloseAt).toLocaleString(undefined, {
					weekday: 'long',
					hour: '2-digit',
					minute: '2-digit'
				})
			: ''
	);

	onMount(() => {
		mounted = true;
		const client = createLiveClient<unknown>({
			streamUrl: `/events/${slug}/live/stream`,
			stateUrl: `/events/${slug}/live/state`,
			onStatus: (next) => (status = next),
			onState: (raw) => {
				const next = parseOnAirState(raw);
				if (next == null) return;
				heard = next;
				if (next.kind === 'entry' && !data.entries.some((entry) => entry.id === next.entryId)) {
					void invalidateAll();
				}
			}
		});
		client.start();
		return () => client.stop();
	});

	async function vote(entryId: string, voted: boolean) {
		const before = votedEntryIds;
		votedOverride = voted ? [...before, entryId] : before.filter((id) => id !== entryId);
		const response = await fetch(`/events/${slug}/live/vote`, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ entryId, voted })
		}).catch(() => null);
		if (response?.ok) return;
		votedOverride = before;
		if (response?.status === 400) votingClosed = true;
		else if (response?.status === 403) void invalidateAll();
	}

	async function react(entryId: string, emoji: string) {
		const before = reactions[entryId];
		reactionsOverride = { ...reactions, [entryId]: emoji };
		const response = await fetch(`/events/${slug}/live/react`, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ entryId, value: emoji })
		}).catch(() => null);
		if (response?.ok) return;
		const { [entryId]: _dropped, ...rest } = reactions;
		reactionsOverride = before === undefined ? rest : { ...rest, [entryId]: before };
	}
</script>

<svelte:head><title>{data.event.name}</title></svelte:head>

<main class="px-sm w-full max-w-[28rem]">
	<CompanionView
		eventName={data.event.name}
		{status}
		{onAir}
		entries={data.entries}
		categoryTotal={data.categoryTotal}
		viewer={{ ...data.viewer, votingOpen: data.viewer.votingOpen && !votingClosed }}
		{votedEntryIds}
		{reactions}
		{closesLabel}
		returnTo="/events/{slug}/live"
		onvote={vote}
		onreact={react}
		onAddTicket={() => (ticketOpen = true)}
	/>
</main>

<TicketDialog bind:isOpen={ticketOpen} form={data.ticketForm} action="/profile?/addTicket" />

{#if data.companionCheckIn && data.companionCheckIn.slug === slug}
	<CheckInDialog eventName={data.companionCheckIn.name} bind:open={checkInOpen} />
{/if}

<style>
	:global(.font-emoji) {
		font-family: 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
	}
</style>
