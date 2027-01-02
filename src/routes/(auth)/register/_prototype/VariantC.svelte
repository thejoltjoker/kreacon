<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import { LoaderCircleIcon } from '@lucide/svelte';
	import PrototypeFields from './PrototypeFields.svelte';

	let {
		loading,
		onRegister
	}: {
		loading: boolean;
		onRegister: () => void;
	} = $props();
</script>

<form
	class="gap-sm flex w-full flex-col"
	onsubmit={(event) => {
		event.preventDefault();
		onRegister();
	}}
>
	<PrototypeFields disabled={loading} />
	{#if loading}
		<div
			class="rounded-form border-primary grid border"
			role="status"
			aria-live="polite"
			aria-busy="true"
		>
			<div class="gap-sm p-sm flex items-center">
				<div
					class="size-form min-h-form min-w-form bg-shade-950/50 text-primary flex items-center justify-center overflow-hidden rounded-sm"
				>
					<LoaderCircleIcon class="animate-spin" />
				</div>
				<div class="flex flex-col">
					<p class="font-bold text-white">Creating your User</p>
					<p class="text-shade-300 text-sm">Sending verification email...</p>
				</div>
			</div>
		</div>
	{:else}
		<Button type="submit">Register</Button>
	{/if}
</form>
