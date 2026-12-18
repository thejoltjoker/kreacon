<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import Navbar from './Navbar.svelte';
	import { adminFixture, userFixture } from '#lib/fixtures';

	const pageWith = (pathname: string, user: typeof userFixture | null) =>
		mockPage({ url: pathname, data: { user } });

	const { Story } = defineMeta({
		title: 'Routes/App/Navbar',
		component: Navbar,
		parameters: { layout: 'fullscreen' },
		beforeEach: pageWith('/', null)
	});
</script>

<Story name="Signed out" />

<Story name="Signed in" beforeEach={pageWith('/entries', userFixture)} />

<Story name="Admin area" beforeEach={pageWith('/admin/events', adminFixture)} />

<Story
	name="Custom title"
	args={{ title: { text: 'Spring Jam', href: '/events/spring-jam' } }}
	beforeEach={pageWith('/events/spring-jam', userFixture)}
/>
