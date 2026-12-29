<script lang="ts">
	import { onMount } from 'svelte';
	import { previewUrlOrStandIn } from '#lib/entries/preview';
	import { t } from '#lib/i18n';
	import { onAirFromItem } from '#lib/screening/onAir';
	import { createBrowserOnAirReporter } from '#lib/screening/onAirReporter';
	import { initialPlayerState, itemAdvance, reducePlayer } from '#lib/screening/playerMachine';
	import type { PageProps } from './$types';
	import CategoryCard from './_components/CategoryCard.svelte';
	import EntryCard from './_components/EntryCard.svelte';
	import EntryStage from './_components/EntryStage.svelte';
	import HandOperatedEndCard from './_components/HandOperatedEndCard.svelte';
	import OutroCard from './_components/OutroCard.svelte';
	import RehearsalSwitch from './_components/RehearsalSwitch.svelte';
	import PreShowCard from './_components/PreShowCard.svelte';
	import ScreeningMedia from './_components/ScreeningMedia.svelte';
	import StageFrame from './_components/StageFrame.svelte';
	import TitleCard from './_components/TitleCard.svelte';

	let { data }: PageProps = $props();

	let player = $state(initialPlayerState);
	let supported = $state(true);
	let rehearsal = $state(true);

	const onAirReporter = createBrowserOnAirReporter(`/admin/events/${data.event.id}/screening/live`);

	const item = $derived(data.plan[player.index]);
	const eventName = $derived(data.event.name);

	function previewFor(entryId: string) {
		const url = data.files[entryId]?.previewUrl;
		return previewUrlOrStandIn({ preview: url ? { url } : null });
	}

	onMount(() => {
		supported = /Chrome\//.test(navigator.userAgent);
		return () => onAirReporter.leave();
	});

	$effect(() => {
		if (supported) onAirReporter.update(onAirFromItem(item), rehearsal);
	});

	$effect(() => {
		const advance = itemAdvance(item);
		if (advance.by !== 'timer') return;
		const timer = setTimeout(() => dispatch('item-elapsed'), advance.ms);
		return () => clearTimeout(timer);
	});

	function dispatch(action: Parameters<typeof reducePlayer>[2]) {
		player = reducePlayer(data.plan, player, action);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') dispatch('next');
		else if (event.key === 'Enter' || event.key === ' ') dispatch('start');
		else return;
		event.preventDefault();
	}
</script>

<svelte:window {onkeydown} onpagehide={() => onAirReporter.leave()} />

<div class="fixed inset-0 z-[1000] cursor-none overflow-hidden bg-black select-none">
	{#if !supported}
		<div
			class="absolute inset-0 flex items-center justify-center p-8 text-center text-3xl text-white"
		>
			{$t('Open Chrome to play the Screening')}
		</div>
	{:else}
		<StageFrame>
			{#key player.index}
				{#if item.kind === 'pre-show'}
					<PreShowCard {eventName} tagline={data.event.tagline} qr={data.qr} />
					<button
						type="button"
						class="absolute inset-0 cursor-none opacity-0"
						onclick={() => dispatch('start')}
					>
						{$t('Start')}
					</button>
					<RehearsalSwitch bind:rehearsal />
				{:else if item.kind === 'title'}
					<TitleCard {eventName} />
				{:else if item.kind === 'category-card'}
					<CategoryCard {eventName} categoryName={item.categoryName} entryCount={item.entryCount} />
				{:else if item.kind === 'entry-card'}
					<EntryCard
						{eventName}
						entryId={item.entryId}
						title={item.title}
						author={item.author}
						categoryName={item.categoryName}
						n={item.n}
						total={item.total}
						qr={data.qr}
						previewUrl={previewFor(item.entryId)}
					/>
				{:else if item.kind === 'entry'}
					<EntryStage
						entryId={item.entryId}
						title={item.title}
						author={item.author}
						categoryName={item.categoryName}
						n={item.n}
						total={item.total}
						qr={data.qr}
					>
						<ScreeningMedia
							mediaType={item.mediaType}
							mediaUrl={data.files[item.entryId]?.mediaUrl ?? null}
							recordingUrl={data.files[item.entryId]?.recordingUrl ?? null}
							previewUrl={previewFor(item.entryId)}
							onended={() => dispatch('media-ended')}
							onfailed={() => dispatch('media-failed')}
						/>
					</EntryStage>
				{:else if item.kind === 'hand-operated-end'}
					<HandOperatedEndCard />
				{:else}
					<OutroCard qr={data.qr} />
				{/if}
			{/key}
		</StageFrame>
	{/if}
</div>
