<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TimesSection from './TimesSection.svelte';
	import { eventPageFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/TimesSection',
		component: TimesSection,
		parameters: { layout: 'padded' },
		args: { event: eventPageFixture }
	});
</script>

<Story name="Default" />
