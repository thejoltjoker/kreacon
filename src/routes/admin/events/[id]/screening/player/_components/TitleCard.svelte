<script lang="ts">
	import { t } from '#lib/i18n';
	import TextCard from './TextCard.svelte';

	let { eventName }: { eventName: string } = $props();
</script>

<TextCard>
	<h1 class="text-[10rem] leading-none font-bold">{$t('Kreacon')}</h1>
	<div class="text-squid-400 line-clamp-1 max-w-[1500px] text-6xl font-bold">{eventName}</div>
</TextCard>
