<script lang="ts">
	import { splitWords, type CardMotion } from '#lib/screening/motion';

	let {
		text,
		motion,
		by = 'word',
		startMs = 450
	}: { text: string; motion?: CardMotion; by?: 'word' | 'letter'; startMs?: number } = $props();
</script>

{#if !motion}
	{text}
{:else}
	{#each splitWords(text) as word, wi (wi)}<span class="mo-mask">
			{#if by === 'letter'}
				{#each Array.from(word) as ch, ci (ci)}<span
						class="mo-pop"
						style="--d:{startMs + (wi * 8 + ci) * 28}ms"
					>
						{ch}
					</span>{/each}
			{:else}
				<span class="mo-pop" style="--d:{startMs + wi * 55}ms">{word}</span>
			{/if}
		</span>{/each}
{/if}
