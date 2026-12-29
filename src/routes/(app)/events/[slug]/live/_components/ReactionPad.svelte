<script lang="ts">
	import EmojiPicker from '#lib/components/EmojiPicker.svelte';
	import { t } from '#lib/i18n';
	import { REACTION_PRESETS, createTapGate } from '#lib/live/companion';
	import { EllipsisIcon } from '@lucide/svelte';
	import ReactionButton from './ReactionButton.svelte';

	let {
		latest,
		disabled = false,
		onreact
	}: { latest?: string; disabled?: boolean; onreact: (emoji: string) => void } = $props();

	const gate = createTapGate();
	let pickerOpen = $state(false);
	let custom = $derived(latest && !REACTION_PRESETS.includes(latest) ? latest : null);

	function tap(emoji: string) {
		if (disabled || !gate()) return false;
		onreact(emoji);
		return true;
	}
</script>

<div class="gap-sm grid grid-cols-4 justify-items-center" data-testid="reaction-pad">
	{#each REACTION_PRESETS as emoji (emoji)}
		<ReactionButton {emoji} {disabled} latest={latest === emoji} ontap={tap} />
	{/each}
	<EmojiPicker bind:open={pickerOpen} handleSubmit={(emoji) => emoji && tap(emoji)}>
		{#snippet trigger(props)}
			<button
				{...props}
				type="button"
				{disabled}
				aria-label={$t('More emoji')}
				class="font-emoji relative grid size-16 touch-manipulation place-items-center rounded-full text-3xl transition-transform select-none active:scale-90 disabled:opacity-40 {custom
					? 'bg-primary/30 ring-primary ring-2'
					: 'bg-shade-700'}"
			>
				{#if custom}
					<span>{custom}</span>
					<span
						class="bg-shade-700 absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full ring-2 ring-black"
					>
						<EllipsisIcon class="size-4" />
					</span>
				{:else}
					<EllipsisIcon class="size-7" />
				{/if}
			</button>
		{/snippet}
	</EmojiPicker>
</div>
<p class="text-shade-400 mt-sm text-center text-sm">{$t('Tap as often as you like')}</p>
