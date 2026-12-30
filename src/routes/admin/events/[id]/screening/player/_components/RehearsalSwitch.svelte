<script lang="ts">
	import { t } from '#lib/i18n';

	let { rehearsal = $bindable() }: { rehearsal: boolean } = $props();
</script>

<button
	type="button"
	role="switch"
	aria-checked={rehearsal}
	aria-keyshortcuts="R"
	data-testid="rehearsal-switch"
	class="absolute top-4 left-4 z-10 cursor-default rounded bg-black/60 px-3 py-1 text-sm text-white"
	onclick={(event) => {
		rehearsal = !rehearsal;
		event.currentTarget.blur();
	}}
>
	{$t('Rehearsal')}: {rehearsal ? $t('On') : $t('Off, reporting to phones')} (R)
</button>
