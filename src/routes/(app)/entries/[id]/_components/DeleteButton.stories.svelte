<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DeleteButton from './DeleteButton.svelte';
	import { entryDetailFixture, userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/DeleteButton',
		component: DeleteButton,
		args: { user: userFixture, entry: entryDetailFixture }
	});
</script>

<Story name="Default" />
