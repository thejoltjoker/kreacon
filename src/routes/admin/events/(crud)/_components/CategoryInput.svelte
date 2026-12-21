<script lang="ts">
	import AlertDialog from '#lib/components/AlertDialog.svelte';
	import Button from '#lib/components/Button.svelte';
	import DumbInput from '#lib/components/Form/DumbInput.svelte';
	import DumbSelect from '#lib/components/Form/DumbSelect.svelte';
	import { PencilIcon, PlusIcon, TrashIcon, UnlockIcon } from '@lucide/svelte';
	import type { CategoryRemovalStatus } from '#lib/events/planEventCategoryChange';
	import type { PageData } from '../create/$types';
	import { page } from '$app/state';
	import { tick } from 'svelte';
	interface Category {
		categoryId: number;
		rules: { text: string; isLocked: boolean }[];
	}
	interface Props {
		category: Category;
		setCategory: (category: Category) => void;
		categoryRemoval?: CategoryRemovalStatus[];
		onRemove: () => void;
	}

	let { category, setCategory, categoryRemoval, onRemove }: Props = $props();
	const persistedCategoryId = category.categoryId;
	const removal = $derived(
		categoryRemoval?.find((status) => status.categoryId === persistedCategoryId)
	);
	const removalBlocked = $derived(removal != null && !removal.allowed);
	const removalReason = $derived(
		removal != null && !removal.allowed
			? removal.reason === 'started'
				? 'Removal is blocked because this Event has Started.'
				: 'Removal is blocked because this Category has Entries.'
			: null
	);
	let { categories } = page.data as PageData;

	let categoriesItems = $derived(
		categories.map((cat: PageData['categories'][number]) => ({
			value: cat.id.toString(),
			label: cat.name
		}))
	);

	let rulesContainerRef: HTMLUListElement | undefined = $state(undefined);

	let selectedCategory = $state(category.categoryId.toString() ?? '');
	let removeDialogOpen = $state(false);

	let categoryName = $derived(
		categories.find((cat: PageData['categories'][number]) => cat.id === category.categoryId)
			?.name ?? 'Unknown'
	);

	const handleAddRule = async (value: string, lockIndex?: number) => {
		const rules = category.rules.map((rule, i) =>
			i === lockIndex ? { ...rule, isLocked: true } : rule
		);
		setCategory({
			...category,
			rules: [...rules, { text: value, isLocked: false }]
		});

		tick().then(() => {
			const inputs = rulesContainerRef?.querySelectorAll('.category-rule');
			if (inputs?.length) {
				(inputs[inputs.length - 1] as HTMLInputElement).focus();
			}
		});
	};

	const handleEditRule = (value: string, index: number) => {
		setCategory({
			...category,
			rules: category.rules.map((rule, i) => (i === index ? { ...rule, text: value } : rule))
		});
	};

	const handleToggleRuleIsLocked = (index: number) => {
		setCategory({
			...category,
			rules: category.rules.map((rule, i) =>
				i === index ? { ...rule, isLocked: !rule.isLocked } : rule
			)
		});
	};
</script>

<div class="gap-sm rounded-form border-divider p-xl flex w-full flex-col border">
	<div class="gap-sm flex items-start justify-between">
		<h4>Category: {categoryName}</h4>
		{#if removalBlocked}
			<Button
				size="icon"
				variant="outline"
				disabled
				aria-label="Remove"
				title={removalReason ?? 'Remove'}
				class="border-destructive hover:bg-destructive/20 hover:text-destructive disabled:border-shade-400 disabled:text-shade-400 disabled:hover:border-shade-400 disabled:hover:text-shade-400 disabled:opacity-100 disabled:hover:bg-transparent"
			>
				<TrashIcon />
			</Button>
		{:else}
			<AlertDialog
				bind:open={removeDialogOpen}
				variant="destructive"
				confirmText="Remove"
				onConfirm={() => {
					removeDialogOpen = false;
					onRemove();
				}}
			>
				{#snippet title()}
					Remove Category
				{/snippet}
				{#snippet description()}
					<p>
						Are you sure you want to remove {categoryName} from this Event?
						<br />
						{#if removal != null}
							Its Rules and Prizes will also be removed.
						{:else}
							Its Rules will also be removed.
						{/if}
					</p>
				{/snippet}
				{#snippet trigger({ props })}
					<Button
						{...props}
						size="icon"
						variant="outline"
						aria-label="Remove"
						title="Remove"
						class="border-destructive hover:bg-destructive/20 hover:text-destructive"
					>
						<TrashIcon />
					</Button>
				{/snippet}
			</AlertDialog>
		{/if}
	</div>
	{#if removalReason}
		<p class="text-destructive text-sm">{removalReason}</p>
	{/if}
	<DumbSelect
		onValueChange={(value) => {
			setCategory({ ...category, categoryId: parseInt(value) });
		}}
		name="categories"
		type="single"
		items={categoriesItems}
		bind:value={selectedCategory}
		placeholder="Select a category"
		disabled={removalBlocked}
	/>

	<div class="mt-sm flex items-center justify-between">
		<h5>Rules</h5>
		<Button
			icon={PlusIcon}
			variant="neutral"
			class="text-shade-300-alt rounded-none border-b border-transparent hover:border-white hover:text-white"
			onclick={() => handleAddRule('')}
		>
			Add Rule
		</Button>
	</div>
	<ul class="gap-sm flex flex-col" bind:this={rulesContainerRef}>
		{#each category.rules as _, index (index)}
			<li class="gap-sm flex items-center">
				<DumbInput
					value={category.rules[index].text}
					type="text"
					onkeydowncapture={(e: KeyboardEvent) => {
						if (e.key === 'Enter') {
							handleAddRule('', index);
						}
					}}
					oninput={(e) => {
						handleEditRule(e.currentTarget.value, index);
					}}
					class="category-rule"
					disabled={category.rules[index].isLocked}
					icon={category.rules[index].isLocked ? PencilIcon : UnlockIcon}
					iconProps={{
						onclick: () => handleToggleRuleIsLocked(index),
						class:
							'cursor-pointer text-white p-xs -mr-xs rounded-xs w-3xl h-3xl hover:bg-muted-background transition-colors'
					}}
				/>
			</li>
		{/each}
	</ul>
</div>
