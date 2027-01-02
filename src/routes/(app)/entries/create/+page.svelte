<script lang="ts">
	import NoticeCard from '#lib/components/NoticeCard.svelte';
	import type { PageData } from './$types';
	import EntryForm from './_components/EntryForm.svelte';

	let { data }: { data: PageData } = $props();
</script>

<!-- TODO Show add ticket form if user has no tickets -->
<section class="pt-lg flex w-full max-w-(--breakpoint-md) flex-col">
	{#if data.notice != null}
		<NoticeCard class="mx-sm md:mx-xl" level={data.notice.level} message={data.notice.message} />
	{/if}
	<EntryForm />
</section>
