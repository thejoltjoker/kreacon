<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Card from './Card.svelte';
	import Button from './Button.svelte';
	import { categoryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({ title: 'Components/Card', component: Card });
</script>

<Story name="Default" asChild>
	<Card>
		<h3 class="font-bold">{categoryFixture.name}</h3>
		<p>{categoryFixture.description}</p>
		<Button>Enter category</Button>
	</Card>
</Story>

<Story name="Long content" asChild>
	<Card class="max-w-sm">
		<h3 class="font-bold">{categoryFixture.name}</h3>
		<p>{categoryFixture.description.repeat(6)}</p>
	</Card>
</Story>
