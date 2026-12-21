<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryGridItemMeta from './EntryGridItemMeta.svelte';
	import { entryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/EntryGridItemMeta',
		component: EntryGridItemMeta,
		args: {
			username: entryFixture.user.username,
			avatarUrl: entryFixture.user.avatar?.url ?? '',
			title: entryFixture.title,
			categoryName: entryFixture.category.name
		}
	});
</script>

<Story name="Default" />

<Story
	name="Long content"
	args={{
		username: 'averyveryverylongusernamethatkeepsgoing',
		title: 'An extraordinarily long entry title that should be truncated or wrapped gracefully',
		categoryName: 'Oldschool Graphics and Other Very Long Category Names'
	}}
/>

<Story name="No avatar" args={{ avatarUrl: '' }} />
