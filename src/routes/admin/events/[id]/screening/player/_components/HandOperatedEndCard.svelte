<script lang="ts">
	import { t } from '#lib/i18n';
	import type { CardMotion } from '#lib/screening/motion';
	import PopText from './PopText.svelte';
	import TextCard from './TextCard.svelte';

	let { motion }: { motion?: CardMotion } = $props();
</script>

<TextCard {motion}>
	<div class:mo-cut={motion} class:mo-out={motion?.out}>
		<h1 class="text-[7rem] leading-none font-bold" class:mo-glitch={motion}>
			<PopText text={$t('Hand-operated end')} {motion} startMs={250} />
		</h1>
	</div>
</TextCard>
