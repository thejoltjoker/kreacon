<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import RulesSection from './RulesSection.svelte';
	import { eventPageFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/RulesSection',
		component: RulesSection,
		parameters: { layout: 'padded' },
		args: { event: eventPageFixture }
	});
</script>

<Story name="Default" />

<Story name="No rules" args={{ event: { ...eventPageFixture, rules: [] } }} />

<Story
	name="Long content"
	args={{
		event: {
			...eventPageFixture,
			rules: [
				...eventPageFixture.rules,
				{
					text: 'Submissions must be original works created during the submission period. Remixes, derivative works and collaborations are allowed only when every contributor is credited in the description and holds the rights to share the material under the chosen license.'
				}
			]
		}
	}}
/>
