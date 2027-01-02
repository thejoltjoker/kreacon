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
	<Button type="submit" disabled={loading} aria-busy={loading}>Register</Button>
	{#if loading}
		<p
			class="text-shade-300 gap-xs pt-xs flex items-center justify-center text-sm"
			aria-live="polite"
		>
			<LoaderCircleIcon class="text-primary size-5 animate-spin" aria-hidden="true" />
			Creating your User...
		</p>
	{/if}
</form>
