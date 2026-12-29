<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import AboutSection from './AboutSection.svelte';
	import { eventPageFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/AboutSection',
		component: AboutSection,
		parameters: { layout: 'padded' },
		args: { event: eventPageFixture }
	});
</script>

<Story name="Default" />

<Story name="No participants" args={{ event: { ...eventPageFixture, participants: 0 } }} />

<Story
	name="Long content"
	args={{
		event: {
			...eventPageFixture,
			name: 'The International Kreacon Festival of Digital Arts, Music and Moving Pictures',
			description: eventPageFixture.description.repeat(3),
			participants: 12840
		}
	}}
/>
