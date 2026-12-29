<script lang="ts">
	import { t } from '#lib/i18n';
	import TextCard from './TextCard.svelte';

	let { qr }: { qr: string } = $props();
</script>

<TextCard>
	<h1 class="text-[9rem] leading-none font-bold">{$t('Voting is open')}</h1>
	<img src={qr} alt="" class="h-[400px] w-[400px] rounded bg-white p-3" />
</TextCard>
