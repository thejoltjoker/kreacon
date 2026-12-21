<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Avatar from './Avatar.svelte';
	import { mediaFixture, userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Avatar',
		component: Avatar,
		args: { src: mediaFixture.imageUrl, username: userFixture.username, size: 'md' },
		argTypes: { size: { control: 'select', options: ['default', 'sm', 'md', 'lg', 'auto'] } }
	});
</script>

<Story name="Default" />

<Story name="Fallback" args={{ src: '' }} />

<Story name="Sizes" asChild>
	<div class="gap-sm flex items-center">
		{#each ['sm', 'default', 'md', 'lg'] as const as size (size)}
			<Avatar src="" username={userFixture.username} {size} />
		{/each}
	</div>
</Story>
