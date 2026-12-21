<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import GitHubButton from './GitHubButton.svelte';

	const { Story } = defineMeta({ title: 'Components/GitHubButton', component: GitHubButton });
</script>

<Story name="Default" />
