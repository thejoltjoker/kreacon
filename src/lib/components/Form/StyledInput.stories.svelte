<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import StyledInput from './StyledInput.svelte';
	import { userFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Components/Form/StyledInput',
		component: StyledInput,
		args: { name: 'username', placeholder: 'Enter a username', value: '' },
		argTypes: { variant: { control: 'select', options: ['default', 'ghost'] } }
	});
</script>

<Story name="Empty" />

<Story name="Filled" args={{ value: userFixture.username }} />

<Story name="Disabled" args={{ value: userFixture.username, disabled: true }} />

<Story name="Read only" args={{ value: userFixture.email, readonly: true }} />

<Story name="Ghost" args={{ variant: 'ghost', value: userFixture.username }} />

<Story name="Long content" args={{ value: 'a-very-long-username-'.repeat(8) }} />
