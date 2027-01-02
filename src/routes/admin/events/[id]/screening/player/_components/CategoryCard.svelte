<script lang="ts">
	import { t } from '#lib/i18n';
	import { countAt, type CardMotion } from '#lib/screening/motion';
	import MotionFrame from './MotionFrame.svelte';
	import PopText from './PopText.svelte';
	import WaveScroller from './WaveScroller.svelte';

	let {
		eventName,
		categoryName,
		entryCount,
		motion
	}: { eventName: string; categoryName: string; entryCount: number; motion?: CardMotion } =
		$props();

	const shown = $derived(motion ? countAt(motion.t, entryCount) : entryCount);
</script>

<MotionFrame {motion}>
	<div class="bg-shade-950 absolute inset-0 text-white">
		{#if motion}
			<WaveScroller
				text={categoryName}
				class="absolute top-[110px] left-0 text-[22rem] leading-none font-bold"
			/>
		{/if}
		<div
			class="absolute top-16 left-24 text-2xl font-bold"
			class:mo-cut={motion}
			class:mo-out={motion?.out}
		>
			<div class:mo-slide={motion} style="--d:350ms">
				{$t('Kreacon')} <span class="text-squid-400">{eventName}</span>
			</div>
		</div>
		<div
			class="absolute right-24 bottom-24 left-24"
			class:mo-cut={motion}
			class:mo-out={motion?.out}
		>
			<h1
				class="-mb-[0.09em] line-clamp-2 pb-[0.09em] text-[9rem] leading-[0.95] font-bold"
				class:mo-glitch={motion}
			>
				<PopText text={categoryName} {motion} by="letter" startMs={250} />
			</h1>
			<div
				class="text-shade-200 mt-8 text-3xl tabular-nums"
				class:mo-slide={motion}
				style="--d:700ms"
			>
				{shown}
				{$t(entryCount === 1 ? 'Entry' : 'Entries')}
			</div>
		</div>
	</div>
</MotionFrame>
