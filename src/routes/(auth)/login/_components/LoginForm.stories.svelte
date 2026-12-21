<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { mockPage } from '#lib/storybook/mockPage';
	import LoginForm from './LoginForm.svelte';
	import { loginFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Auth/LoginForm',
		component: LoginForm,
		args: { data: loginFormFixture },
		beforeEach: mockPage({ url: '/login' })
	});
</script>

<Story name="Default" />

<Story
	name="Invalid credentials"
	args={{
		data: {
			...loginFormFixture,
			data: { email: 'pixelpilot@example.com', password: '' },
			valid: false,
			posted: true,
			errors: { password: ['Password is required'] },
			message: { status: 'error', text: 'Invalid email or password' }
		}
	}}
/>
