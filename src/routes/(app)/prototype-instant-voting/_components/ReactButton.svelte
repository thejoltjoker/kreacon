<!-- PROTOTYPE (#292): an emoji that can be tapped again and again, with a short cooldown ring. -->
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
	{#if cooling}
		<span
			class="cool pointer-events-none absolute inset-0 rounded-full"
			style="animation-duration:{sim.cooldown}ms"
		></span>
	{/if}
	<span class={cooling ? 'pop' : ''}>{emoji}</span>
	{#each bursts as b (b.id)}
		<span class="burst pointer-events-none absolute" style="--dx:{b.dx}px">{emoji}</span>
	{/each}
</button>

<style>
	.cool {
		background: conic-gradient(rgb(255 255 255 / 0.35) var(--p), transparent 0);
		animation: cool linear forwards;
		mask: radial-gradient(circle, transparent 62%, black 64%);
	}
	@property --p {
		syntax: '<percentage>';
		inherits: false;
		initial-value: 100%;
	}
	@keyframes cool {
		from {
			--p: 100%;
		}
		to {
			--p: 0%;
		}
	}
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
