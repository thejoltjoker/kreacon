<script lang="ts">
	import { t } from '#lib/i18n';
	import type { CardMotion } from '#lib/screening/motion';
	import type { ReactionFeed } from '#lib/screening/reactionSprites';
	import Backdrop from './Backdrop.svelte';
	import IdPill from './IdPill.svelte';
	import MotionFrame from './MotionFrame.svelte';
	import PopText from './PopText.svelte';
	import ReactionSprites from './ReactionSprites.svelte';

	let {
		eventName,
		entryId,
		title,
		author,
		categoryName,
		n,
		total,
		qr,
		previewUrl,
		motion,
		reactions
	}: {
		eventName: string;
		entryId: string;
		title: string;
		author: string;
		categoryName: string;
		n: number;
		total: number;
		qr: string;
		previewUrl: string;
		motion?: CardMotion;
		reactions?: ReactionFeed;
	} = $props();
</script>

<MotionFrame {motion}>
	<div class="absolute inset-y-0 right-0 left-[400px] overflow-hidden text-white">
		<div
			class="absolute inset-0"
			class:mo-drift={motion}
			style="--len:{motion?.durationMs ?? 5000}ms"
		>
			<Backdrop src={previewUrl} />
		</div>
		<div
			class="absolute inset-0 flex flex-col justify-center gap-10 px-24"
			class:mo-cut={motion}
			class:mo-out={motion?.out}
		>
			<h1
				class="-mb-[0.09em] line-clamp-3 pb-[0.09em] text-[6rem] leading-none font-bold"
				class:mo-glitch={motion}
			>
				<PopText text={title} {motion} />
			</h1>
			<div class="flex gap-24 text-3xl">
				<div class="min-w-0" class:mo-slide={motion} style="--d:800ms">
					<div class="text-shade-300 text-xl">{$t('Author')}</div>
					<div class="truncate font-bold">{author}</div>
				</div>
				<div class="min-w-0" class:mo-slide={motion} style="--d:900ms">
					<div class="text-shade-300 text-xl">{$t('Category')}</div>
					<div class="truncate font-bold">{categoryName}</div>
				</div>
			</div>
		</div>
	</div>
	<div
		class="bg-shade-950 absolute inset-y-0 left-0 w-[400px] border-r border-white/10 p-10 text-white"
		class:mo-rail={motion}
	>
		<div class="text-xl font-bold" class:mo-cut={motion} class:mo-out={motion?.out}>
			<div class:mo-slide={motion} style="--d:350ms">
				{$t('Kreacon')} <span class="text-squid-400">{eventName}</span>
			</div>
		</div>
		<div class="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 px-10">
			<img src={qr} alt="" class="h-[300px] w-[300px] rounded bg-white p-2" class:mo-qr={motion} />
			<div class:mo-cut={motion} class:mo-out={motion?.out}>
				<div class="flex" class:mo-slide={motion} style="--d:700ms">
					<IdPill id={entryId} class="text-base" />
				</div>
			</div>
			<div
				class="text-shade-200 text-center text-lg"
				class:mo-cut={motion}
				class:mo-out={motion?.out}
			>
				<div class:mo-slide={motion} style="--d:780ms">{$t('Scan to vote & react')}</div>
			</div>
		</div>
		<div
			class="text-shade-300 absolute bottom-10 left-10 text-lg"
			class:mo-cut={motion}
			class:mo-out={motion?.out}
		>
			<div class:mo-slide={motion} style="--d:850ms">{n} / {total}</div>
		</div>
	</div>
	{#if reactions}<ReactionSprites place="card" {entryId} feed={reactions} />{/if}
</MotionFrame>
