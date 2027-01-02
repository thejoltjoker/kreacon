<script lang="ts">
	import { cardSpritePosition, laneOf, type Sprite } from '#lib/screening/reactionSprites';

	let { sprite, nowMs }: { sprite: Sprite; nowMs: number } = $props();
	const at = $derived(cardSpritePosition(laneOf(sprite.id), nowMs - sprite.at));
</script>

{#if at.visible}
	<span
		class="absolute leading-none"
		style:left="{at.x}px"
		style:top="{at.y}px"
		style:font-size="{at.size}px"
	>
		{sprite.emoji}
	</span>
{/if}
