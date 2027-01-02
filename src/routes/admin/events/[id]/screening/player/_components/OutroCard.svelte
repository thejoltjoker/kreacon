<script lang="ts">
	import { t } from '#lib/i18n';
	import type { CardMotion } from '#lib/screening/motion';
	import PopText from './PopText.svelte';
	import TextCard from './TextCard.svelte';

	let { qr, motion }: { qr: string; motion?: CardMotion } = $props();
</script>

<TextCard {motion}>
	<div class:mo-cut={motion} class:mo-out={motion?.out}>
		<h1 class="text-[9rem] leading-none font-bold" class:mo-glitch={motion}>
			<PopText text={$t('Voting is open')} {motion} startMs={250} />
		</h1>
	</div>
	<img src={qr} alt="" class="h-[400px] w-[400px] rounded bg-white p-3" class:mo-qr={motion} />
</TextCard>
