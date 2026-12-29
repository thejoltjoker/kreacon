<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/Button.svelte';
	import { t } from '#lib/i18n';
	import { buildScreeningPlan } from '#lib/screening/buildScreeningPlan';
	import type { PageData } from './$types';
	import CategoryOrderList from './_components/CategoryOrderList.svelte';

	let { data }: { data: PageData } = $props();

	let order = $state<number[]>([]);
	let seed = $state(0);
	let locked = $state(false);
	let categoryCardSeconds = $state(5);
	let entryCardSeconds = $state(5);
	let stillSeconds = $state(15);

	$effect(() => {
		order = data.settings.categoryOrder;
		seed = data.settings.seed;
		locked = data.settings.locked;
		categoryCardSeconds = data.settings.categoryCardMs / 1000;
		entryCardSeconds = data.settings.entryCardMs / 1000;
		stillSeconds = data.settings.stillMs / 1000;
	});

	const plan = $derived(
		buildScreeningPlan(
			{
				...data.settings,
				categoryOrder: order,
				seed,
				locked: locked && data.settings.locked,
				categoryCardMs: categoryCardSeconds * 1000,
				entryCardMs: entryCardSeconds * 1000,
				stillMs: stillSeconds * 1000
			},
			data.entries
		)
	);

	const shownCounts = $derived(
		new Map(
			plan.flatMap((item) =>
				item.kind === 'category-card' ? [[item.eventCategoryId, item.entryCount] as const] : []
			)
		)
	);
	const categories = $derived(
		data.categories.map((category) => ({
			...category,
			entryCount: shownCounts.get(category.eventCategoryId) ?? 0
		}))
	);

	function reroll() {
		seed = crypto.getRandomValues(new Uint32Array(1))[0] % 2147483647;
	}

	const lastChanged = $derived(
		data.updatedAt == null
			? null
			: new Date(data.updatedAt).toLocaleString('en-GB', {
					day: '2-digit',
					month: 'short',
					year: 'numeric',
					hour: '2-digit',
					minute: '2-digit'
				})
	);
</script>

<div class="p-sm md:p-xl gap-lg flex w-full max-w-(--breakpoint-md) flex-col">
	<header class="gap-xs flex flex-col">
		<h1 class="text-h2 font-bold">{$t('Screening')}: {data.event.name}</h1>
		<p class="text-shade-300" data-testid="last-changed">
			{lastChanged == null ? $t('Not saved yet') : `${$t('Last changed')} ${lastChanged}`}
		</p>
		<a class="underline" href={resolve('/admin/events')}>{$t('Back to events')}</a>
	</header>

	<form method="POST" action="?/save" use:enhance class="gap-lg flex flex-col">
		{#each order as id (id)}
			<input type="hidden" name="categoryOrder" value={id} />
		{/each}
		<input type="hidden" name="seed" value={seed} />
		<input type="hidden" name="locked" value={locked} />

		<section class="gap-sm flex flex-col">
			<h2 class="text-h3 font-bold">{$t('Category order')}</h2>
			<CategoryOrderList bind:order {categories} />
		</section>

		<section class="gap-sm flex flex-col">
			<h2 class="text-h3 font-bold">{$t('Entry order')}</h2>
			<p class="text-shade-300" data-testid="seed">{$t('Seed')}: {seed}</p>
			<div class="gap-sm flex">
				<Button type="button" variant="muted" disabled={locked} onclick={reroll}>
					{$t('Re-roll')}
				</Button>
				<Button type="button" variant="muted" onclick={() => (locked = !locked)}>
					{locked ? $t('Unlock') : $t('Lock')}
				</Button>
			</div>
			<p class="text-shade-300" data-testid="lock-status">
				{locked ? $t('Locked') : $t('Unlocked')}
			</p>
		</section>

		<section class="gap-sm flex flex-col">
			<h2 class="text-h3 font-bold">{$t('Timings')}</h2>
			<label class="gap-xs flex flex-col">
				{$t('Category card seconds')}
				<input
					class="rounded-form bg-shade-800 px-sm h-form"
					type="number"
					name="categoryCardSeconds"
					min="0.5"
					max="600"
					step="0.5"
					bind:value={categoryCardSeconds}
				/>
			</label>
			<label class="gap-xs flex flex-col">
				{$t('Entry card seconds')}
				<input
					class="rounded-form bg-shade-800 px-sm h-form"
					type="number"
					name="entryCardSeconds"
					min="0.5"
					max="600"
					step="0.5"
					bind:value={entryCardSeconds}
				/>
			</label>
			<label class="gap-xs flex flex-col">
				{$t('Still seconds')}
				<input
					class="rounded-form bg-shade-800 px-sm h-form"
					type="number"
					name="stillSeconds"
					min="0.5"
					max="600"
					step="0.5"
					bind:value={stillSeconds}
				/>
			</label>
		</section>

		<div class="gap-sm flex">
			<Button type="submit">{$t('Save')}</Button>
			<Button
				href={`${resolve('/admin/events/[id]/screening', { id: String(data.event.id) })}/player`}
				variant="outline"
				data-testid="open-player"
			>
				{$t('Open player')}
			</Button>
		</div>
	</form>

	<section class="gap-sm flex flex-col" data-testid="plan-preview">
		<h2 class="text-h3 font-bold">{$t('Resulting order')}</h2>
		<ol class="gap-xs flex flex-col">
			{#each plan as item, index (index)}
				{#if item.kind === 'category-card'}
					<li class="text-h4 mt-sm font-bold" data-testid="plan-category">
						{item.categoryName}
					</li>
				{:else if item.kind === 'entry'}
					<li data-testid="plan-entry">
						{item.n}. {item.title}
						<span class="text-shade-300">{item.author}</span>
					</li>
				{:else if item.kind === 'hand-operated-end'}
					<li class="text-h4 mt-sm font-bold" data-testid="plan-hand-operated-end">
						{$t('Hand-operated end')}
					</li>
				{/if}
			{/each}
		</ol>
	</section>
</div>
