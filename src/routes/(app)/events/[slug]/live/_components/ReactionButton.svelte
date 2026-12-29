<script lang="ts">
	import { t } from '#lib/i18n';

	let {
		emoji,
		latest = false,
		disabled = false,
		ontap
	}: {
		emoji: string;
		latest?: boolean;
		disabled?: boolean;
		ontap: (emoji: string) => boolean;
	} = $props();

	let popping = $state(false);
	let bursts = $state<{ id: number; dx: number }[]>([]);
	let count = 0;

	function tap() {
		if (!ontap(emoji)) return;
		navigator.vibrate?.(10);
		const id = count++;
		bursts.push({ id, dx: Math.round((Math.random() - 0.5) * 40) });
		setTimeout(() => (bursts = bursts.filter((burst) => burst.id !== id)), 900);
		popping = true;
		setTimeout(() => (popping = false), 180);
	}
</script>

<button
	type="button"
	onclick={tap}
	{disabled}
	aria-label="{$t('React with')} {emoji}"
	data-testid="reaction-{emoji}"
	class="font-emoji relative grid size-16 touch-manipulation place-items-center rounded-full text-3xl transition-transform select-none active:scale-90 disabled:opacity-40 {latest
		? 'bg-primary/30 ring-primary ring-2'
		: 'bg-shade-700'}"
>
	<span class={popping ? 'pop' : ''}>{emoji}</span>
	{#each bursts as burst (burst.id)}
		<span class="burst pointer-events-none absolute" style="--dx:{burst.dx}px">{emoji}</span>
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
