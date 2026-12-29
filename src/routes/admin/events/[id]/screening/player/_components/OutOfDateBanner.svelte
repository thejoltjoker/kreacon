<script lang="ts">
	import { t } from '#lib/i18n';

	let { running, onreprepare }: { running: boolean; onreprepare: () => void } = $props();
</script>

<div class="bg-sun-900 flex items-center gap-3 rounded p-3" role="status" data-testid="out-of-date">
	<strong>{$t('Out of date')}</strong>
	<span class="flex-1">
		{$t(
			'The server has changes since you prepared. The show plays what you prepared until you re-prepare.'
		)}
	</span>
	<button
		type="button"
		class="bg-shade-50 text-shade-950 rounded px-4 py-2 font-semibold disabled:opacity-50"
		disabled={running}
		onclick={onreprepare}
	>
		{$t('Re-prepare')}
	</button>
</div>
