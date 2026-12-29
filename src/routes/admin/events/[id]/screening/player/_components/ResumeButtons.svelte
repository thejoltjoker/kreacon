<script lang="ts">
	import { t } from '#lib/i18n';

	let {
		title,
		running,
		onresume,
		onstart
	}: { title: string | null; running: boolean; onresume: () => void; onstart: () => void } =
		$props();
</script>

<button
	type="button"
	class="bg-shade-50 text-shade-950 ml-auto rounded px-4 py-2 font-semibold disabled:opacity-50"
	disabled={running}
	onclick={onresume}
>
	{#if title != null}
		{$t('Resume at')} "{title}"
	{:else}
		{$t('Resume')}
	{/if}
</button>
<button
	type="button"
	class="bg-shade-600 rounded px-4 py-2 font-semibold disabled:opacity-50"
	disabled={running}
	onclick={onstart}
>
	{$t('Start over')}
</button>
