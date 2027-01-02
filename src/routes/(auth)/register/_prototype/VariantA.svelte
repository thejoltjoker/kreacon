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
	<Button type="submit" disabled={loading} aria-busy={loading}>
		{#if loading}
			<LoaderCircleIcon class="animate-spin" />
		{/if}
		Register
	</Button>
</form>
