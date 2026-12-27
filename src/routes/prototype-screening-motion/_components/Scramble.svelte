<!-- PROTOTYPE (#279): demoscene text decrypt, driven by the item clock so pause/speed hold. -->
<script lang="ts">
	import { hash } from '../sequence';

	let {
		text,
		t,
		start = 0,
		dur = 900,
		final = false
	}: { text: string; t: number; start?: number; dur?: number; final?: boolean } = $props();

	const GLYPHS = '!<>-_/[]{}=+*^?#$%&@01ABCDEFXYZ';
	let chars = $derived(Array.from(text));
	let front = $derived(final ? chars.length : ((t - start) / dur) * chars.length);
	let tick = $derived(Math.floor(t / 50));
	const glyph = (i: number) => GLYPHS[Math.floor(hash(i * 131 + tick * 7) * GLYPHS.length)];
</script>

<!-- prettier-ignore -->
{#each chars as c, i (i)}{#if i < front || c === ' '}{c}{:else if i < front + 8}<span class="relative"><span class="opacity-0">{c}</span><span class="text-squid-300 absolute top-0 left-0">{glyph(i)}</span></span>{:else}<span class="opacity-0">{c}</span>{/if}{/each}
