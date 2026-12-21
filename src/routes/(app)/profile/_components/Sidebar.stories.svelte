<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { page } from '$app/state';
	import Sidebar from './Sidebar.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Profile/Sidebar',
		component: Sidebar,
		parameters: { docs: { story: { inline: false } } }
	});
</script>

<Story
	name="General"
	beforeEach={() => {
		page.url = new URL('http://localhost/profile');
	}}
/>

<Story
	name="Password"
	beforeEach={() => {
		page.url = new URL('http://localhost/profile/password');
	}}
/>

<Story
	name="Tickets"
	beforeEach={() => {
		page.url = new URL('http://localhost/profile/tickets');
	}}
/>
