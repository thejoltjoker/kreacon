<script lang="ts">
	import { t } from '#lib/i18n';
	import Backdrop from './Backdrop.svelte';
	import IdPill from './IdPill.svelte';

	let {
		eventName,
		entryId,
		title,
		author,
		categoryName,
		n,
		total,
		qr,
		previewUrl
	}: {
		eventName: string;
		entryId: string;
		title: string;
		author: string;
		categoryName: string;
		n: number;
		total: number;
		qr: string;
		previewUrl: string;
	} = $props();
</script>

<div
	class="bg-shade-950 absolute inset-y-0 left-0 w-[400px] border-r border-white/10 p-10 text-white"
>
	<div class="text-xl font-bold">
		{$t('Kreacon')} <span class="text-squid-400">{eventName}</span>
	</div>
	<div class="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 px-10">
		<img src={qr} alt="" class="h-[300px] w-[300px] rounded bg-white p-2" />
		<IdPill id={entryId} class="text-base" />
		<div class="text-shade-200 text-center text-lg">{$t('Scan to vote & react')}</div>
	</div>
	<div class="text-shade-300 absolute bottom-10 left-10 text-lg">{n} / {total}</div>
</div>
<div class="absolute inset-y-0 right-0 left-[400px] overflow-hidden text-white">
	<Backdrop src={previewUrl} />
	<div class="absolute inset-0 flex flex-col justify-center gap-10 px-24">
		<h1 class="line-clamp-3 text-[6rem] leading-none font-bold">{title}</h1>
		<div class="flex gap-24 text-3xl">
			<div class="min-w-0">
				<div class="text-shade-300 text-xl">{$t('Author')}</div>
				<div class="truncate font-bold">{author}</div>
			</div>
			<div class="min-w-0">
				<div class="text-shade-300 text-xl">{$t('Category')}</div>
				<div class="truncate font-bold">{categoryName}</div>
			</div>
		</div>
	</div>
</div>
