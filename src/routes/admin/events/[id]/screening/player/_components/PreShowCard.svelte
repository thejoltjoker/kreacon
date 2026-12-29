<script lang="ts">
	import { t } from '#lib/i18n';
	import type { CardMotion } from '#lib/screening/motion';
	import PopText from './PopText.svelte';
	import TextCard from './TextCard.svelte';

	let {
		eventName,
		tagline,
		qr,
		motion
	}: { eventName: string; tagline: string; qr: string; motion?: CardMotion } = $props();
</script>

<TextCard {motion}>
	<div class:mo-cut={motion} class:mo-out={motion?.out}>
		<h1
			class="-mb-[0.09em] line-clamp-2 max-w-[1500px] pb-[0.09em] text-[8rem] leading-[0.95] font-bold"
			class:mo-glitch={motion}
		>
			<PopText text={eventName} {motion} startMs={250} />
		</h1>
	</div>
	<div class:mo-cut={motion} class:mo-out={motion?.out}>
		<div
			class="text-shade-200 line-clamp-2 max-w-[1500px] text-4xl"
			class:mo-slide={motion}
			style="--d:700ms"
		>
			{tagline}
		</div>
	</div>
	<img src={qr} alt="" class="h-[300px] w-[300px] rounded bg-white p-2" class:mo-qr={motion} />
	<div class="text-3xl font-bold" class:mo-cut={motion} class:mo-out={motion?.out}>
		<span class="block" class:mo-slide={motion} style="--d:850ms">{$t('Get ready to vote')}</span>
	</div>
</TextCard>
