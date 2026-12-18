<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import DumbInput from './DumbInput.svelte';
	import { userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/DumbInput',
		component: DumbInput,
		args: { name: 'username', label: 'Username', placeholder: 'Enter a username' }
	});
</script>

<Story name="Empty" />

<Story name="Filled" args={{ value: userFixture.username }} />

<Story name="With hint" args={{ hint: 'Visible to other participants' }} />

<Story name="Disabled" args={{ value: userFixture.username, disabled: true }} />

<Story name="Error" args={{ value: 'x', errors: ['Username is too short'] }} />

<Story
	name="Textarea"
	args={{ type: 'textarea', name: 'description', label: 'Description', value: '' }}
/>
