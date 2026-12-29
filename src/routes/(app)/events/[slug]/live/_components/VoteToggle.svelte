<script lang="ts">
	import { t } from '#lib/i18n';
	import { CheckIcon } from '@lucide/svelte';

	let {
		voted,
		disabled = false,
		size = 'lg',
		class: cls = '',
		ontoggle
	}: {
		voted: boolean;
		disabled?: boolean;
		size?: 'lg' | 'sm';
		class?: string;
		ontoggle: () => void;
	} = $props();
</script>

<button
	type="button"
	{disabled}
	onclick={ontoggle}
	aria-pressed={voted}
	data-testid="vote-toggle"
	class="rounded-button gap-xs inline-flex items-center justify-center font-bold transition-all active:scale-95 disabled:opacity-40 {voted
		? 'bg-shade-700 text-white'
		: 'bg-primary text-white'} {size === 'lg'
		? 'h-input-lg px-3xl text-lg'
		: 'px-md h-9 text-sm'} {cls}"
>
	{#if voted}
		<CheckIcon class={size === 'lg' ? 'size-5' : 'size-4'} />
		{$t('Voted')}
	{:else}
		{$t('Vote')}
	{/if}
</button>
