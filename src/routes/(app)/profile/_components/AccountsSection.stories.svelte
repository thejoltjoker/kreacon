<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import AccountsSection from './AccountsSection.svelte';
	import { profileAccountFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Profile/AccountsSection',
		component: AccountsSection,
		args: { accounts: profileAccountFixtures }
	});
</script>

<Story name="Default" />

<Story name="Empty" args={{ accounts: [] }} />

<Story
	name="Long account id"
	args={{
		accounts: [
			{ provider: 'discord', providerAccountId: '1'.repeat(80) },
			...profileAccountFixtures
		]
	}}
/>
