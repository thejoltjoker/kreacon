<!--
	PROTOTYPE (#279): old-demo sine scroller. The text scrolls left while every letter bobs on a
	sine with a phase offset, so the wave travels along the line. Both copies use the same phase
	per letter, so the -50% loop is seamless. CSS-driven: pause, speed and final frame apply.
-->
<script lang="ts">
	let { text, class: klass = '' }: { text: string; class?: string } = $props();
	let chars = $derived(Array.from(`${text}   `));
</script>

{#snippet copy()}
	<span class="flex">
		{#each chars as c, i (i)}<span class="wave" style="--i:{i}">{c === ' ' ? ' ' : c}</span>{/each}
	</span>
{/snippet}

<div class="scroller flex whitespace-nowrap {klass}">
	{@render copy()}{@render copy()}
</div>

<style>
	.scroller {
		color: transparent;
		-webkit-text-stroke: 2px rgb(255 255 255 / 0.09);
		animation: scroll 24s linear infinite;
	}
	@keyframes scroll {
		to {
			transform: translateX(-50%);
		}
	}
	.wave {
		display: inline-block;
		animation: wave 2.4s ease-in-out infinite;
		animation-delay: calc(var(--i) * -110ms);
	}
	@keyframes wave {
		0%,
		100% {
			transform: translateY(-60px);
		}
		50% {
			transform: translateY(60px);
		}
	}
</style>
