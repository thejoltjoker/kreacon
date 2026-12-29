<script lang="ts">
	import { t } from '#lib/i18n';
	import type { LiveStatus } from '#lib/live/liveClient';

	let { status }: { status: LiveStatus } = $props();

	const dot = { live: 'bg-green-500', slow: 'bg-tertiary', offline: 'bg-destructive' };
</script>

<span class="gap-2xs inline-flex items-center text-sm" role="status" data-testid="live-pill">
	<span class="relative flex size-2.5">
		{#if status !== 'offline'}
			<span
				class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 {dot[
					status
				]}"
			></span>
		{/if}
		<span class="relative inline-flex size-2.5 rounded-full {dot[status]}"></span>
	</span>
	{#if status === 'live'}
		{$t('Live')}
	{:else if status === 'slow'}
		{$t('Live (slow connection)')}
	{:else}
		{$t('Reconnecting…')}
	{/if}
</span>
