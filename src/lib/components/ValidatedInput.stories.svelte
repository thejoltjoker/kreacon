<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ValidatedInput from './ValidatedInput.svelte';
	import { userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/ValidatedInput',
		component: ValidatedInput,
		args: { name: 'username', label: 'Username', value: '' }
	});
</script>

<Story name="Empty" />

<Story name="Valid" args={{ value: userFixture.username }} />

<Story name="Checking" args={{ value: userFixture.username, delayed: true }} />

<Story name="Error" args={{ value: 'x', errors: 'Username is too short' }} />

<Story
	name="Multiple errors"
	args={{ value: 'x', errors: ['Username is too short', 'Username must contain a letter'] }}
/>

<Story
	name="Email"
	args={{ type: 'email', name: 'email', label: 'Email', value: userFixture.email }}
/>

<Story
	name="Password"
	args={{ type: 'password', name: 'password', label: 'Password', value: 'hunter2hunter2' }}
/>
