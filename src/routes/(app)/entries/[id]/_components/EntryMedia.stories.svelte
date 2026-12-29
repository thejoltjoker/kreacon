<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntryMedia from './EntryMedia.svelte';
	import { entryDetailFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Detail/EntryMedia',
		component: EntryMedia,
		parameters: { layout: 'padded' },
		args: { media: entryDetailFixture.media }
	});
</script>

<Story name="Default" />

<Story name="Missing media" args={{ media: null }} />
