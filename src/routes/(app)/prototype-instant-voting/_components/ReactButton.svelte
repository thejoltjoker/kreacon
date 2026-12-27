<!-- PROTOTYPE (#292): an emoji that can be tapped again and again. Taps inside the cooldown are ignored, with no ring. -->
<script lang="ts">
	import { sim } from '../sim.svelte';

	let {
		entryId,
		emoji,
		size = 56,
		class: cls = ''
	}: { entryId: string; emoji: string; size?: number; class?: string } = $props();

	let cooling = $state(false);
	let bursts = $state<{ id: number; dx: number }[]>([]);
	let n = 0;
	let latest = $derived(sim.reactions[entryId] === emoji);

	function tap() {
		if (cooling || !sim.canReact) return;
		sim.react(entryId, emoji);
		navigator.vibrate?.(10);
		const id = n++;
		bursts.push({ id, dx: Math.round((Math.random() - 0.5) * 40) });
		setTimeout(() => (bursts = bursts.filter((b) => b.id !== id)), 900);
		cooling = true;
		setTimeout(() => (cooling = false), sim.cooldown);
	}
</script>

<button
	type="button"
	onclick={tap}
	disabled={!sim.canReact}
	aria-label="React with {emoji}"
	class="relative grid place-items-center rounded-full transition-transform select-none active:scale-90 disabled:opacity-40 {latest
		? 'bg-primary/30 ring-primary ring-2'
		: 'bg-shade-700'} {cls}"
	style="width:{size}px;height:{size}px;font-size:{size * 0.5}px;touch-action:manipulation"
>
	<span class={cooling ? 'pop' : ''}>{emoji}</span>
	{#each bursts as b (b.id)}
		<span class="burst pointer-events-none absolute" style="--dx:{b.dx}px">{emoji}</span>
	{/each}
</button>

<style>
	.pop {
		animation: pop 180ms ease-out;
	}
	@keyframes pop {
		50% {
			transform: scale(1.35);
		}
	}
	.burst {
		animation: burst 900ms ease-out forwards;
	}
	@keyframes burst {
		from {
			transform: translate(0, 0) scale(1);
			opacity: 1;
		}
		to {
			transform: translate(var(--dx), -90px) scale(0.6);
			opacity: 0;
		}
	}
</style>
