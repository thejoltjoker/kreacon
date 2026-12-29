<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { page } from '$app/state';
	import RegisterForm from './RegisterForm.svelte';
	import { registerFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Auth/RegisterForm',
		component: RegisterForm,
		parameters: { docs: { story: { inline: false } } }
	});
</script>

<Story
	name="Empty"
	beforeEach={() => {
		page.data = { form: registerFormFixture };
	}}
/>

<Story
	name="Filled"
	beforeEach={() => {
		page.data = {
			form: {
				...registerFormFixture,
				data: { username: 'pixelpilot', email: 'pixelpilot@example.com', password: '' }
			}
		};
	}}
/>

<Story
	name="Errors"
	beforeEach={() => {
		page.data = {
			form: {
				...registerFormFixture,
				data: { username: 'pixel pilot', email: 'not-an-email', password: 'short' },
				errors: {
					username: ['Username can only contain letters, numbers, and underscores'],
					email: ['Invalid email address'],
					password: ['Password is too short']
				}
			}
		};
	}}
/>
