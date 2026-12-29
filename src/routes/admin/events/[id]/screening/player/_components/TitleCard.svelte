<script lang="ts">
	import { t } from '#lib/i18n';
	import type { CardMotion } from '#lib/screening/motion';
	import PopText from './PopText.svelte';
	import TextCard from './TextCard.svelte';

	let { eventName, motion }: { eventName: string; motion?: CardMotion } = $props();
</script>

<TextCard {motion}>
	<div class:mo-cut={motion} class:mo-out={motion?.out}>
		<h1 class="text-[10rem] leading-none font-bold" class:mo-glitch={motion}>
			<PopText text={$t('Kreacon')} {motion} by="letter" startMs={250} />
		</h1>
	</div>
	<div class:mo-cut={motion} class:mo-out={motion?.out}>
		<div
			class="text-squid-400 -mb-[0.25em] line-clamp-1 max-w-[1500px] pb-[0.25em] text-6xl font-bold"
			class:mo-slide={motion}
			style="--d:700ms"
		>
			{eventName}
		</div>
	</div>
</TextCard>
