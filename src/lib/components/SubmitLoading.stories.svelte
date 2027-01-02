<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import SubmitLoading from './SubmitLoading.svelte';

	const { Story } = defineMeta({
		title: 'Components/SubmitLoading',
		component: SubmitLoading,
		args: {
			loading: false,
			disabled: false,
			status: 'Creating your User...'
		}
	});
</script>

<Story name="Idle">
	{#snippet template(args)}
		<SubmitLoading loading={args.loading} disabled={args.disabled} status={args.status}>
			Register
		</SubmitLoading>
	{/snippet}
</Story>

<Story name="Loading" args={{ loading: true }}>
	{#snippet template(args)}
		<SubmitLoading loading={args.loading} disabled={args.disabled} status={args.status}>
			Register
		</SubmitLoading>
	{/snippet}
</Story>

<Story name="Disabled" args={{ disabled: true }}>
	{#snippet template(args)}
		<SubmitLoading loading={args.loading} disabled={args.disabled} status={args.status}>
			Register
		</SubmitLoading>
	{/snippet}
</Story>
