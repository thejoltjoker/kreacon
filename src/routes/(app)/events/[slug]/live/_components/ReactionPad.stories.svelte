<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ReactionPad from './ReactionPad.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Events/Live/ReactionPad',
		component: ReactionPad,
		args: { onreact: () => {} }
	});
</script>

<Story name="Default" />

<Story name="Latest is a preset" args={{ latest: '🎉' }} />

<Story name="Latest from the picker" args={{ latest: '🦄' }} />

<Story name="Disabled" args={{ disabled: true }} />
