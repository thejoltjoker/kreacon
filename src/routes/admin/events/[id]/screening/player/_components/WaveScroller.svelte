<script lang="ts">
	let { text, class: klass = '' }: { text: string; class?: string } = $props();
	const chars = $derived(Array.from(`${text}   `));
</script>

{#snippet copy()}
	<span class="flex">
		{#each chars as c, i (i)}<span class="mo-wave" style="--i:{i}">
				{c === ' ' ? ' ' : c}
			</span>{/each}
	</span>
{/snippet}

<div class="mo-wave-scroller flex whitespace-nowrap {klass}" aria-hidden="true">
	{@render copy()}{@render copy()}
</div>
