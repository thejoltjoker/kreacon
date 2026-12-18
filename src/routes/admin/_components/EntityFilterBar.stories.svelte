<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EntityFilterBar from './EntityFilterBar.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/EntityFilterBar',
		component: EntityFilterBar,
		args: { entityName: 'categories' }
	});
</script>

<Story name="Default" />

<Story name="No buttons" args={{ buttons: false }} />
