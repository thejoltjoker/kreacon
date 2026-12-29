<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import OAuthButtons from './OAuthButtons.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Auth/OAuthButtons',
		component: OAuthButtons,
		args: { providers: ['discord', 'github'] }
	});
</script>

<Story name="All providers" />

<Story name="Discord only" args={{ providers: ['discord'] }} />

<Story name="GitHub only" args={{ providers: ['github'] }} />

<Story name="No providers" args={{ providers: [] }} />
