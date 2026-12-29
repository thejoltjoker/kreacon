<script lang="ts">
	import { untrack } from 'svelte';
	import {
		BAR_SPRITE_LIFE_MS,
		CARD_SPRITE_LIFE_MS,
		createSpriteField,
		type ReactionFeed,
		type Sprite
	} from '#lib/screening/reactionSprites';
	import BarSprite from './BarSprite.svelte';
	import CardSprite from './CardSprite.svelte';
	import ReactionFilters from './ReactionFilters.svelte';

	let {
		place,
		entryId,
		feed
	}: {
		/** `card` rises up the right-edge lane of the Entry card, `bar` inside the bar's slot. */
		place: 'card' | 'bar';
		entryId: string;
		feed: ReactionFeed;
	} = $props();

	const field = untrack(() =>
		createSpriteField({
			now: () => feed.elapsedMs(),
			lifeMs: place === 'card' ? CARD_SPRITE_LIFE_MS : BAR_SPRITE_LIFE_MS
		})
	);
	let sprites = $state<Sprite[]>([]);
	let nowMs = $state(0);

	$effect(() => {
		let raf = requestAnimationFrame(function frame() {
			sprites = [...field.step(feed.queue, entryId)];
			nowMs = feed.elapsedMs();
			raf = requestAnimationFrame(frame);
		});
		return () => cancelAnimationFrame(raf);
	});
</script>

<ReactionFilters />
<div
	class="pointer-events-none absolute inset-0 overflow-hidden"
	class:z-10={place === 'card'}
	style:filter="url(#rx-px{place === 'card' ? 6 : 4})"
	data-testid="reaction-sprites-{place}"
>
	{#each sprites as sprite (sprite.id)}
		{#if place === 'card'}
			<CardSprite {sprite} {nowMs} />
		{:else}
			<BarSprite {sprite} {nowMs} />
		{/if}
	{/each}
</div>
