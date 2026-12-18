<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import Navbar from './Navbar.svelte';
	import { adminFixture, userFixture } from '#lib/fixtures';

	const pageWith = (pathname: string, user: typeof userFixture | null) => ({
		sveltekit_experimental: {
			stores: { page: { url: new URL(`http://localhost${pathname}`), data: { user } } }
		}
	});

	const { Story } = defineMeta({
		title: 'Routes/App/Navbar',
		component: Navbar,
		parameters: { layout: 'fullscreen', ...pageWith('/', null) }
	});
</script>

<Story name="Signed out" />

<Story name="Signed in" parameters={pageWith('/entries', userFixture)} />

<Story name="Admin area" parameters={pageWith('/admin/events', adminFixture)} />

<Story
	name="Custom title"
	args={{ title: { text: 'Spring Jam', href: '/events/spring-jam' } }}
	parameters={pageWith('/events/spring-jam', userFixture)}
/>
