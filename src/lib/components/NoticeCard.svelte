<script lang="ts">
	import { cn } from '#lib/utils';
	import type { NoticeLevel } from '#lib/types/notice';
	import { InfoIcon, OctagonXIcon, TriangleAlertIcon } from '@lucide/svelte';

	interface Props {
		level: NoticeLevel;
		message: string;
		class?: string;
	}

	let { level, message, class: className }: Props = $props();

	const Icon = $derived(
		level === 'outage' ? OctagonXIcon : level === 'warning' ? TriangleAlertIcon : InfoIcon
	);
</script>

<div
	role={level === 'info' ? 'status' : 'alert'}
	data-level={level}
	class={cn(
		'gap-md p-lg flex items-start rounded-md border',
		level === 'info' && 'border-primary bg-primary/10',
		level === 'warning' && 'border-tertiary bg-tertiary/10',
		level === 'outage' && 'border-destructive bg-destructive/10',
		className
	)}
>
	<Icon
		class={cn(
			'mt-3xs size-5 shrink-0',
			level === 'info' && 'text-primary-light',
			level === 'warning' && 'text-tertiary',
			level === 'outage' && 'text-destructive'
		)}
	/>
	<p class="whitespace-pre-line">{message}</p>
</div>
