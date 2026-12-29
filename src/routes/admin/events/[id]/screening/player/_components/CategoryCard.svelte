<script lang="ts">
	import { t } from '#lib/i18n';

	let {
		eventName,
		categoryName,
		entryCount
	}: { eventName: string; categoryName: string; entryCount: number } = $props();
</script>

<div class="bg-shade-950 absolute inset-0 text-white">
	<div class="absolute top-16 left-24 text-2xl font-bold">
		{$t('Kreacon')} <span class="text-squid-400">{eventName}</span>
	</div>
	<div class="absolute right-24 bottom-24 left-24">
		<h1 class="line-clamp-2 text-[9rem] leading-[0.95] font-bold">{categoryName}</h1>
		<div class="text-shade-200 mt-8 text-3xl">
			{entryCount}
			{$t(entryCount === 1 ? 'Entry' : 'Entries')}
		</div>
	</div>
</div>
