<script lang="ts">
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n';
	import type { CardMotion } from '#lib/screening/motion';
	import type { ReactionFeed } from '#lib/screening/reactionSprites';
	import IdPill from './IdPill.svelte';
	import MotionFrame from './MotionFrame.svelte';
	import ReactionSprites from './ReactionSprites.svelte';

	let {
		entryId,
		title,
		author,
		categoryName,
		n,
		total,
		qr,
		motion,
		reactions,
		bare = false,
		children
	}: {
		entryId: string;
		title: string;
		author: string;
		categoryName: string;
		n: number;
		total: number;
		qr: string;
		motion?: CardMotion;
		reactions?: ReactionFeed;
		bare?: boolean;
		children?: Snippet;
	} = $props();
</script>

<MotionFrame {motion}>
	{#if !bare}
		<div class="absolute inset-x-0 top-0 h-[984px] bg-black" class:mo-reveal={motion}>
			{@render children?.()}
		</div>
	{/if}
	<div
		class="bg-shade-950 absolute inset-x-0 bottom-0 flex h-24 items-center gap-6 border-t border-white/10 px-6 text-white"
		class:mo-bar={motion}
	>
		{#if motion?.progress != null}
			<div
				class="bg-squid-400 absolute -top-px left-0 h-[3px]"
				style:width="{motion.progress * 100}%"
			></div>
		{/if}
		<img src={qr} alt="" class="h-16 w-16 shrink-0 rounded bg-white p-1" class:mo-qr-sm={motion} />
		<div class="flex shrink-0" class:mo-slide={motion} style="--d:750ms">
			<IdPill id={entryId} class="shrink-0 text-sm" />
		</div>
		<div class="min-w-0 flex-1 truncate text-2xl" class:mo-slide={motion} style="--d:820ms">
			<span class="font-bold">{title}</span>
			<span class="text-shade-300">{$t('by')} {author}</span>
		</div>
		<div
			class="text-shade-200 flex shrink-0 gap-6 text-xl"
			class:mo-slide={motion}
			style="--d:900ms"
		>
			<span>{categoryName}</span>
			<span>{n} / {total}</span>
		</div>
		<div class="relative h-full w-[360px] shrink-0" data-testid="reactions-slot">
			{#if reactions}<ReactionSprites place="bar" {entryId} feed={reactions} />{/if}
		</div>
	</div>
</MotionFrame>
