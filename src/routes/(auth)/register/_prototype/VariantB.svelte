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
	<div class="gap-sm flex w-full items-center">
		{#if loading}
			<LoaderCircleIcon class="text-primary size-5 shrink-0 animate-spin" aria-hidden="true" />
			<span class="sr-only" aria-live="polite">Registering</span>
		{/if}
		<Button type="submit" class="min-w-0 flex-1" disabled={loading} aria-busy={loading}>
			Register
		</Button>
	</div>
</form>
