<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import HorizontalMenu from './HorizontalMenu.svelte';
	import HorizontalMenuItem from './HorizontalMenuItem.svelte';

	const { Story } = defineMeta({
		title: 'Components/HorizontalMenu',
		component: HorizontalMenu
	});
</script>

<Story
	name="Default"
	asChild
	parameters={{
		sveltekit_experimental: { stores: { page: { url: new URL('http://localhost/events') } } }
	}}
>
	<HorizontalMenu>
		<HorizontalMenuItem href="/events">Events</HorizontalMenuItem>
		<HorizontalMenuItem href="/entries">Entries</HorizontalMenuItem>
		<HorizontalMenuItem href="/about">About</HorizontalMenuItem>
	</HorizontalMenu>
</Story>

<Story name="Without active highlight" asChild>
	<HorizontalMenu highlightActive={false}>
		<HorizontalMenuItem href="/">Events</HorizontalMenuItem>
		<HorizontalMenuItem href="/entries">Entries</HorizontalMenuItem>
	</HorizontalMenu>
</Story>
