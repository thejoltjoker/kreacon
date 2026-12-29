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
	import { initialPlayerState, itemAdvance, reducePlayer } from '#lib/screening/playerMachine';
	import { PrepareController } from './prepareController.svelte';
	import type { PageProps } from './$types';
	import CategoryCard from './_components/CategoryCard.svelte';
	import EntryCard from './_components/EntryCard.svelte';
	import EntryStage from './_components/EntryStage.svelte';
	import HandOperatedEndCard from './_components/HandOperatedEndCard.svelte';
	import OutroCard from './_components/OutroCard.svelte';
	import PreparePanel from './_components/PreparePanel.svelte';
	import PreShowCard from './_components/PreShowCard.svelte';
	import ScreeningMedia from './_components/ScreeningMedia.svelte';
	import StageFrame from './_components/StageFrame.svelte';
	import TitleCard from './_components/TitleCard.svelte';

	let { data }: PageProps = $props();

	let player = $state(initialPlayerState);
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
		preparing = false;
	}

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
		if (preparing) return;
		if (event.key === 'ArrowRight') dispatch('next');
		else if (event.key === 'Enter' || event.key === ' ') dispatch('start');
		else return;
		event.preventDefault();
	}
</script>

<svelte:window {onkeydown} />

<div class="fixed inset-0 z-[1000] cursor-none overflow-hidden bg-black select-none">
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
							mediaUrl={fileUrl(item.entryId, 'mediaUrl')}
							recordingUrl={fileUrl(item.entryId, 'recordingUrl')}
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
