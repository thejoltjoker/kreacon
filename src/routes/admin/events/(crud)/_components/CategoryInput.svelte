<script lang="ts">
	import AlertDialog from '#lib/components/AlertDialog.svelte';
	import Button from '#lib/components/Button.svelte';
	import DumbInput from '#lib/components/Form/DumbInput.svelte';
	import DumbSelect from '#lib/components/Form/DumbSelect.svelte';
	import { PencilIcon, PlusIcon, TrashIcon, UnlockIcon } from '@lucide/svelte';
	import type {
		CategoryRemovalBlockedReason,
		CategoryRemovalStatus
	} from '#lib/events/planEventCategoryChange';
	import { t } from '#lib/i18n';
	import type { PageData } from '../create/$types';
	import { page } from '$app/state';
	import { tick, untrack } from 'svelte';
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
	const blockedReasons: Record<CategoryRemovalBlockedReason, string> = {
		started: 'Removal is blocked because this Event has Started.',
		entries: 'Removal is blocked because this Category has Entries.'
	};
	const categoryIdOnLoad = untrack(() => category.categoryId);
	const savedCategoryRemoval = $derived(
		categoryRemoval?.find((status) => status.categoryId === categoryIdOnLoad)
	);
	const isSaved = $derived(savedCategoryRemoval != null);
	const removalBlockedReason = $derived(
		savedCategoryRemoval != null && !savedCategoryRemoval.allowed
			? $t(blockedReasons[savedCategoryRemoval.reason])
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
			?.name ?? $t('Unknown')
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
		<h4>{$t('Category')}: {categoryName}</h4>
		{#if removalBlockedReason}
			<Button
				size="icon"
				variant="outline"
				disabled
				aria-label={$t('Remove')}
				title={removalBlockedReason}
				class="border-destructive hover:bg-destructive/20 hover:text-destructive disabled:border-shade-400 disabled:text-shade-400 disabled:hover:border-shade-400 disabled:hover:text-shade-400 disabled:opacity-100 disabled:hover:bg-transparent"
			>
				<TrashIcon />
			</Button>
		{:else}
			<AlertDialog
				bind:open={removeDialogOpen}
				variant="destructive"
				confirmText={$t('Remove')}
				onConfirm={() => {
					removeDialogOpen = false;
					onRemove();
				}}
			>
				{#snippet title()}
					{$t('Remove Category')}
				{/snippet}
				{#snippet description()}
					<p class="font-bold">{categoryName}</p>
					<p>
						{$t('Are you sure you want to remove this Category from the Event?')}
						<br />
						{#if isSaved}
							{$t('Its Rules and any Prizes will also be removed.')}
						{:else}
							{$t('Its Rules will also be removed.')}
						{/if}
					</p>
				{/snippet}
				{#snippet trigger({ props })}
					<Button
						{...props}
						size="icon"
						variant="outline"
						aria-label={$t('Remove')}
						title={$t('Remove')}
						class="border-destructive hover:bg-destructive/20 hover:text-destructive"
					>
						<TrashIcon />
					</Button>
				{/snippet}
			</AlertDialog>
		{/if}
	</div>
	{#if savedCategoryRemoval?.allowed === false && savedCategoryRemoval.reason === 'entries'}
		<p class="text-destructive text-sm">{removalBlockedReason}</p>
	{/if}
	<DumbSelect
		onValueChange={(value) => {
			setCategory({ ...category, categoryId: parseInt(value) });
		}}
		name="categories"
		type="single"
		items={categoriesItems}
		bind:value={selectedCategory}
		placeholder={$t('Select a category')}
		disabled={isSaved}
	/>

	<div class="mt-sm flex items-center justify-between">
		<h5>Rules</h5>
		<Button
			icon={PlusIcon}
			variant="neutral"
			class="text-shade-300-alt rounded-none border-b border-transparent hover:border-white hover:text-white"
			onclick={() => handleAddRule('')}
		>
			{$t('Add Rule')}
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
