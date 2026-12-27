<!-- PROTOTYPE (#292): Vote / Voted, one per Entry, can be taken back. -->
<script lang="ts">
	import { CheckIcon } from '@lucide/svelte';
	import { sim } from '../sim.svelte';
	let {
		entryId,
		size = 'lg',
		class: cls = ''
	}: { entryId: string; size?: 'lg' | 'sm'; class?: string } = $props();
	let voted = $derived(!!sim.votes[entryId]);
</script>

<button
	type="button"
	disabled={!sim.canVote}
	onclick={() => sim.toggleVote(entryId)}
	class="rounded-button gap-xs inline-flex items-center justify-center font-bold transition-all active:scale-95 disabled:opacity-40 {voted
		? 'bg-shade-700 text-white'
		: 'bg-primary text-white'} {size === 'lg'
		? 'h-input-lg px-3xl text-lg'
		: 'px-md h-9 text-sm'} {cls}"
>
	{#if voted}<CheckIcon class={size === 'lg' ? 'size-5' : 'size-4'} /> Voted{:else}Vote{/if}
</button>
