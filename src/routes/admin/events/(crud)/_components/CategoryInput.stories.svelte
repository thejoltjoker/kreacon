<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { categoryFixture, categoryFixtures } from '#lib/fixtures';
	import { mockPage } from '#lib/storybook/mockPage';
	import CategoryInput from './CategoryInput.svelte';

	const savedCategory = {
		categoryId: categoryFixture.id,
		rules: [
			{ text: 'Maximum 64 colours', isLocked: true },
			{ text: 'No AI generated artwork', isLocked: true }
		]
	};

	const { Story } = defineMeta({
		title: 'Routes/Admin/Events/CategoryInput',
		component: CategoryInput,
		beforeEach: mockPage({ data: { categories: categoryFixtures } }),
		args: {
			category: savedCategory,
			setCategory: () => {},
			onRemove: () => {},
			categoryRemoval: [{ categoryId: categoryFixture.id, allowed: true }]
		}
	});
</script>

<Story name="Saved, removable" />

<Story
	name="Saved, Event has Started"
	args={{
		categoryRemoval: [{ categoryId: categoryFixture.id, allowed: false, reason: 'started' }]
	}}
/>

<Story
	name="Saved, Category has Entries"
	args={{
		categoryRemoval: [{ categoryId: categoryFixture.id, allowed: false, reason: 'entries' }]
	}}
/>

<Story
	name="Unsaved"
	args={{ category: { categoryId: 0, rules: [] }, categoryRemoval: undefined }}
/>
