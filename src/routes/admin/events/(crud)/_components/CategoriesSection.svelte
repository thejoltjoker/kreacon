<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import type { ZCreateEventSchema } from '#lib/schemas/eventSchema';
	import { PlusIcon } from '@lucide/svelte';
	import { getContext } from 'svelte';
	import { type Infer, type SuperForm } from 'sveltekit-superforms/client';
	import type { CategoryRemovalStatus } from '#lib/events/planEventCategoryChange';
	import CategoryInput from './CategoryInput.svelte';
	import { page } from '$app/state';

	interface CategoriesSectionProps {
		/**
		 * Optional SuperForm instance. If not provided, will attempt to get from GenericForm context
		 * Must be provided if used outside of GenericForm
		 * @default undefined
		 */
		superform?: SuperForm<Infer<ZCreateEventSchema>>;
	}

	let { superform }: CategoriesSectionProps = $props();

	if (superform == null) {
		superform = getContext<SuperForm<Infer<ZCreateEventSchema>>>('superform');
		if (superform == null) {
			throw new Error('Failed to load form context');
		}
	}

	const { form } = superform;
	const categoryRemoval = $derived(
		(page.data as { categoryRemoval?: CategoryRemovalStatus[] }).categoryRemoval
	);
	let nextCategoryKey = $form.categories.length;
	let categoryKeys = $state($form.categories.map((_, index) => index));
</script>

<div class="flex items-center justify-between">
	<h3>Categories</h3>
	<Button
		icon={PlusIcon}
		variant="outline"
		onclick={() => {
			categoryKeys = [...categoryKeys, nextCategoryKey];
			nextCategoryKey += 1;
			$form.categories = [...$form.categories, { categoryId: 0, rules: [] }];
		}}
	>
		Add Category
	</Button>
</div>
{#each $form.categories as _, index (categoryKeys[index])}
	<CategoryInput
		category={$form.categories[index]}
		setCategory={(data) => {
			$form.categories = $form.categories.map((c, i) => (i === index ? data : c));
		}}
		{categoryRemoval}
		onRemove={() => {
			categoryKeys = categoryKeys.filter((_, i) => i !== index);
			$form.categories = $form.categories.filter((_, i) => i !== index);
		}}
	/>
{/each}
