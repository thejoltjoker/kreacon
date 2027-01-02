<script lang="ts">
	import { t } from '#lib/i18n';
	import { cn } from '#lib/utils';
	import { ChevronDownIcon, ChevronUpIcon, GripVerticalIcon } from '@lucide/svelte';

	interface Props {
		order: number[];
		categories: { eventCategoryId: number; name: string; entryCount: number }[];
	}

	let { order = $bindable(), categories }: Props = $props();

	const byId = $derived(
		new Map(categories.map((category) => [category.eventCategoryId, category]))
	);
	let dragging: number | null = $state(null);

	function move(from: number, to: number) {
		if (to < 0 || to >= order.length || from === to) return;
		const next = [...order];
		const [item] = next.splice(from, 1);
		next.splice(to, 0, item);
		order = next;
	}

	function drop(targetIndex: number) {
		if (dragging == null) return;
		move(order.indexOf(dragging), targetIndex);
		dragging = null;
	}
</script>

<ol class="gap-xs flex flex-col" data-testid="category-order">
	{#each order as id, index (id)}
		{@const category = byId.get(id)}
		{#if category}
			{@const empty = category.entryCount === 0}
			<li
				class={cn(
					'gap-sm rounded-form border-shade-700 p-xs flex items-center border',
					empty && 'opacity-40',
					dragging === id && 'border-primary'
				)}
				data-testid="category-order-item"
				data-empty={empty}
				draggable="true"
				ondragstart={() => (dragging = id)}
				ondragend={() => (dragging = null)}
				ondragover={(event) => event.preventDefault()}
				ondrop={() => drop(index)}
			>
				<GripVerticalIcon class="text-shade-300 size-5 cursor-grab" aria-hidden="true" />
				<span class="grow font-bold">{category.name}</span>
				<span class="text-shade-300">
					{empty ? $t('No published Entries') : `${category.entryCount} ${$t('Entries')}`}
				</span>
				<button
					type="button"
					class="disabled:opacity-30"
					aria-label={`${$t('Move up')}: ${category.name}`}
					disabled={index === 0}
					onclick={() => move(index, index - 1)}
				>
					<ChevronUpIcon class="size-5" />
				</button>
				<button
					type="button"
					class="disabled:opacity-30"
					aria-label={`${$t('Move down')}: ${category.name}`}
					disabled={index === order.length - 1}
					onclick={() => move(index, index + 1)}
				>
					<ChevronDownIcon class="size-5" />
				</button>
			</li>
		{/if}
	{/each}
</ol>
