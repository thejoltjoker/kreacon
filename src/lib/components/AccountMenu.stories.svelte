<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import AccountMenu from './AccountMenu.svelte';
	import { adminFixture, userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/AccountMenu',
		component: AccountMenu,
		parameters: {
			sveltekit_experimental: {
				stores: { page: { url: new URL('http://localhost/'), data: { user: userFixture } } }
			}
		}
	});
</script>

<Story name="User" />

<Story
	name="Admin"
	parameters={{
		sveltekit_experimental: {
			stores: { page: { url: new URL('http://localhost/'), data: { user: adminFixture } } }
		}
	}}
/>
