<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { previewUrlOrStandIn } from '#lib/entries/preview';
	import { t } from '#lib/i18n';
	import { buildSnapshotManifest } from '#lib/screening/snapshot/snapshotManifest';
	import {
		localizeUrl,
		revokeSnapshotUrls,
		readSnapshotUrls,
		type LocalUrls
	} from '#lib/screening/snapshot/snapshotReader';
	import { PrepareController } from './prepareController.svelte';
	import { createItemClock } from '#lib/screening/itemClock';
	import { createLiveClient } from '#lib/live/liveClient';
	import { createMotionDriver } from '#lib/screening/motionDriver.svelte';
	import { createMusicController } from '#lib/screening/musicController';
	import { onAirFromItem } from '#lib/screening/onAir';
	import { createBrowserOnAirReporter } from '#lib/screening/onAirReporter';
	import { createReactionQueue, parseLiveReaction } from '#lib/screening/reactionQueue';
	import { initialOperatorState, keyToCommand, reduceOperator } from '#lib/screening/operatorKeys';
	import { itemAdvance, reducePlayer } from '#lib/screening/playerMachine';
	import { musicShouldPlay } from '#lib/screening/screeningMusic';
	import type { PageProps } from './$types';
	import CategoryCard from './_components/CategoryCard.svelte';
	import EntryCard from './_components/EntryCard.svelte';
	import EntryStage from './_components/EntryStage.svelte';
	import HandOperatedEndCard from './_components/HandOperatedEndCard.svelte';
	import OutroCard from './_components/OutroCard.svelte';
	import PreparePanel from './_components/PreparePanel.svelte';
	import RehearsalSwitch from './_components/RehearsalSwitch.svelte';
	import PreShowCard from './_components/PreShowCard.svelte';
	import ScreeningMedia from './_components/ScreeningMedia.svelte';
	import StageFrame from './_components/StageFrame.svelte';
	import TitleCard from './_components/TitleCard.svelte';

	let { data }: PageProps = $props();

	let player = $state(initialOperatorState);
	const clock = createItemClock();
	let supported = $state(true);
	let preparing = $state(true);
	let localUrls = $state<LocalUrls>(new Map());

	const prepare = untrack(
		() =>
			new PrepareController(
				data.event.id,
				buildSnapshotManifest(data.plan, data.files, data.music),
				data.plan
			)
	);

	async function leavePrepare() {
		revokeSnapshotUrls(localUrls);
		localUrls = await readSnapshotUrls(prepare.storage, prepare.manifest.items);
		music = createMusicController(
			data.music.map((track) => ({ url: localizeUrl(localUrls, track.url) }))
		);
		preparing = false;
	}
	let stageEl = $state<HTMLDivElement>();

	const driver = createMotionDriver({
		clock,
		root: () => stageEl,
		paused: () => player.paused,
		durationMs: () => {
			const advance = itemAdvance(item);
			return advance.by === 'timer' ? advance.ms : null;
		},
		itemKey: () => `${player.index}:${player.epoch}`
	});
	const motion = $derived(driver.motion);

	let rehearsal = $state(true);

	const onAirReporter = createBrowserOnAirReporter(`/admin/events/${data.event.id}/screening/live`);

	const reactionQueue = createReactionQueue();
	const reactions = { queue: reactionQueue, elapsedMs: () => clock.elapsedMs() };

	const item = $derived(data.plan[player.index]);
	const eventName = $derived(data.event.name);

	function fileUrl(entryId: string, field: 'mediaUrl' | 'recordingUrl') {
		return localizeUrl(localUrls, data.files[entryId]?.[field] ?? null);
	}

	function previewFor(entryId: string) {
		const url = data.files[entryId]?.previewUrl;
		return localizeUrl(localUrls, previewUrlOrStandIn({ preview: url ? { url } : null }));
	}

	onMount(() => {
		supported = /Chrome\//.test(navigator.userAgent);
		prepare.refreshEstimate();
		return () => onAirReporter.leave();
	});

	$effect(() => {
		if (supported && !preparing) onAirReporter.update(onAirFromItem(item), rehearsal);
	});

	let music = $state<ReturnType<typeof createMusicController> | null>(null);
	$effect(() => () => music?.destroy());

	$effect(() => {
		if (!supported || preparing || rehearsal) return;
		const reactionsUrl = `/admin/events/${data.event.id}/screening/reactions`;
		const feed = createLiveClient<unknown>({
			streamUrl: reactionsUrl,
			stateUrl: reactionsUrl,
			fetchState: async () => null,
			onStatus: () => {},
			onState: (message) => {
				const reaction = parseLiveReaction(message);
				if (reaction != null && !untrack(() => player.paused)) reactionQueue.push(reaction);
			}
		});
		feed.start();
		return () => feed.stop();
	});

	$effect(() => {
		void `${player.index}:${player.epoch}`;
		reactionQueue.clear();
	});
	$effect(() =>
		music?.setWanted(musicShouldPlay(data.plan, player.index) && !player.paused && !player.blackout)
	);

	$effect(() => {
		if (preparing) return;
		void player.epoch;
		const advance = itemAdvance(item);
		clock.begin(
			advance.by === 'timer' ? advance.ms : null,
			() => dispatch('item-elapsed'),
			untrack(() => player.paused)
		);
		return () => clock.stop();
	});

	$effect(() => {
		if (player.paused) clock.pause();
		else clock.resume();
	});

	function dispatch(action: Parameters<typeof reducePlayer>[2]) {
		player = { ...player, ...reducePlayer(data.plan, player, action) };
	}

	function onkeydown(event: KeyboardEvent) {
		if (preparing) return;
		const command = keyToCommand(event);
		if (!command) return;
		player = reduceOperator(data.plan, player, command, clock.elapsedMs());
		event.preventDefault();
	}
</script>

<svelte:window {onkeydown} onpagehide={() => onAirReporter.leave()} />

<div
	bind:this={stageEl}
	class="fixed inset-0 z-[1000] cursor-none overflow-hidden bg-black select-none"
>
	{#if !supported}
		<div
			class="absolute inset-0 flex items-center justify-center p-8 text-center text-3xl text-white"
		>
			{$t('Open Chrome to play the Screening')}
		</div>
	{:else if preparing}
		<PreparePanel eventName={data.event.name} controller={prepare} onstart={leavePrepare} />
	{:else}
		<StageFrame>
			{#key `${player.index}:${player.epoch}`}
				{#if item.kind === 'pre-show'}
					<PreShowCard {motion} {eventName} tagline={data.event.tagline} qr={data.qr} />
					<button
						type="button"
						class="absolute inset-0 cursor-none opacity-0"
						onclick={() => dispatch('start')}
					>
						{$t('Start')}
					</button>
					<RehearsalSwitch bind:rehearsal />
				{:else if item.kind === 'title'}
					<TitleCard {motion} {eventName} />
				{:else if item.kind === 'category-card'}
					<CategoryCard
						{motion}
						{eventName}
						categoryName={item.categoryName}
						entryCount={item.entryCount}
					/>
				{:else if item.kind === 'entry-card'}
					<EntryCard
						{motion}
						{reactions}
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
						{motion}
						{reactions}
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
							mediaUrl={fileUrl(item.entryId, 'mediaUrl')}
							recordingUrl={fileUrl(item.entryId, 'recordingUrl')}
							previewUrl={previewFor(item.entryId)}
							hasPreview={item.previewId != null}
							paused={player.paused}
							muted={player.blackout}
							onended={() => dispatch('media-ended')}
							onfailed={() => dispatch('media-failed')}
						/>
					</EntryStage>
				{:else if item.kind === 'hand-operated-end'}
					<HandOperatedEndCard {motion} />
				{:else}
					<OutroCard {motion} qr={data.qr} />
				{/if}
			{/key}
		</StageFrame>
		<div
			class="pointer-events-none absolute inset-0 bg-black transition-opacity duration-700"
			class:opacity-0={!player.blackout}
			data-testid="blackout"
			data-blackout={player.blackout}
		></div>
	{/if}
</div>
