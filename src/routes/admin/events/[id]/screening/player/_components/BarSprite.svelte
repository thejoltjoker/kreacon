<script lang="ts">
	import {
		barShards,
		barSpritePosition,
		laneOf,
		type Sprite
	} from '#lib/screening/reactionSprites';

	let { sprite, nowMs }: { sprite: Sprite; nowMs: number } = $props();
	const at = $derived(barSpritePosition(laneOf(sprite.id), nowMs - sprite.at));
</script>

{#if !at.popped}
	<span class="absolute text-[40px] leading-none" style:left="{at.x}px" style:top="{at.y}px">
		{sprite.emoji}
	</span>
{:else}
	{#each barShards(at) as shard, i (i)}
		<span
			class="absolute h-2 w-2 {shard.tone === 'squid' ? 'bg-squid-400' : 'bg-bubblegum-400'}"
			style:left="{shard.x}px"
			style:top="{shard.y}px"
		></span>
	{/each}
{/if}
