<script lang="ts">
	import type { publishNoticeSchema } from '#lib/schemas/notice';
	import { getContext, onMount } from 'svelte';
	import type { Infer, SuperForm } from 'sveltekit-superforms';

	let { initial }: { initial: Infer<typeof publishNoticeSchema> } = $props();

	const { form } = getContext<SuperForm<Infer<typeof publishNoticeSchema>>>('superform');

	onMount(() => form.set(initial));
</script>
