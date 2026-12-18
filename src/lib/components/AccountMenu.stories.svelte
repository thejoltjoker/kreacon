<script module lang="ts">
	import { mockPage } from '#lib/storybook/mockPage';
	import { defineMeta } from '@storybook/sveltekit';
	import AccountMenu from './AccountMenu.svelte';
	import { adminFixture, userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/AccountMenu',
		component: AccountMenu,
		beforeEach: mockPage({ data: { user: userFixture } })
	});
</script>

<Story name="User" />

<Story name="Admin" beforeEach={mockPage({ data: { user: adminFixture } })} />
