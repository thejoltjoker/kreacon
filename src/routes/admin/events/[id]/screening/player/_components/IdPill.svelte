<script lang="ts">
	import { t } from '#lib/i18n';

	let { id, class: klass = '' }: { id: string; class?: string } = $props();
</script>

<div
	class="inline-flex w-fit items-center gap-3 rounded-full border border-white/70 bg-black/40 py-1 pr-3 pl-1 font-bold text-white {klass}"
>
	<span class="rounded-full bg-white px-2 py-0.5 text-[0.7em] text-black uppercase">
		{$t('id')}
	</span>
	{id}
</div>
