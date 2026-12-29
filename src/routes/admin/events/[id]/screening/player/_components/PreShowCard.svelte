<script lang="ts">
	import { t } from '#lib/i18n';
	import TextCard from './TextCard.svelte';

	let { eventName, tagline, qr }: { eventName: string; tagline: string; qr: string } = $props();
</script>

<TextCard>
	<h1 class="line-clamp-2 max-w-[1500px] text-[8rem] leading-[0.95] font-bold">{eventName}</h1>
	<div class="text-shade-200 line-clamp-2 max-w-[1500px] text-4xl">{tagline}</div>
	<img src={qr} alt="" class="h-[300px] w-[300px] rounded bg-white p-2" />
	<div class="text-3xl font-bold">{$t('Get ready to vote')}</div>
</TextCard>
