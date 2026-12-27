<!-- PROTOTYPE (#292): the 8th slot. Opens the full emoji picker; once a non-preset emoji is picked
     it shows in the slot with a small "…" badge, and tapping opens the picker again. -->
<script lang="ts">
	import EmojiPicker from '#lib/components/EmojiPicker.svelte';
	import { EllipsisIcon } from '@lucide/svelte';
	import { PRESETS, sim } from '../sim.svelte';

	let {
		entryId,
		size = 56,
		class: cls = ''
	}: { entryId: string; size?: number; class?: string } = $props();

	let open = $state(false);
	let mine = $derived(sim.reactions[entryId]);
	let custom = $derived(mine && !PRESETS.includes(mine) ? mine : null);
</script>

<EmojiPicker bind:open handleSubmit={(emoji) => emoji && sim.react(entryId, emoji)}>
	{#snippet trigger(props)}
		<button
			{...props}
			type="button"
			disabled={!sim.canReact}
			aria-label="More emoji"
			class="relative grid place-items-center rounded-full transition-transform select-none active:scale-90 disabled:opacity-40 {custom
				? 'bg-primary/30 ring-primary ring-2'
				: 'bg-shade-700'} {cls}"
			style="width:{size}px;height:{size}px;font-size:{size * 0.5}px;touch-action:manipulation"
		>
			{#if custom}
				<span>{custom}</span>
				<span
					class="bg-shade-700 absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full ring-2 ring-black"
				>
					<EllipsisIcon class="size-4" />
				</span>
			{:else}
				<EllipsisIcon style="width:{size * 0.45}px;height:{size * 0.45}px" />
			{/if}
		</button>
	{/snippet}
</EmojiPicker>
