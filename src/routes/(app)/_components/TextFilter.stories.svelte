<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TextFilter from './TextFilter.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/TextFilter',
		component: TextFilter
	});
</script>

<Story name="Empty" />

<Story
	name="With query"
	parameters={{
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/entries?q=pixel+art') } }
		}
	}}
/>
