<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/i18n';
	import { previewUrlOrStandIn } from '#lib/entries/preview';
	import { createPublicUrl } from '#lib/utils';
	import { type PageData } from './$types';
	import HeaderSection from './_components/HeaderSection.svelte';
	import InfoSection from './_components/InfoSection.svelte';
	import MediaSection from './_components/MediaSection.svelte';
	import TicketDialog from '../../profile/_components/TicketDialog.svelte';
	import ReactionsSection from './_components/ReactionsSection.svelte';

	const user = $derived(page.data.user);

	let { data }: { data: PageData } = $props();
	let isVoted = $state(data.isVoted ?? false);
	let entry = $derived(data.entry);
	let isOpenForVoting = $derived(data.isOpenForVoting ?? false);
	let voteCount = $derived(data.voteCount);
	let ticketRevoked = $derived(data.ticketRevoked ?? false);
	let voteTicket = $derived(data.voteTicket ?? 'allowed');
	let addingTicket = $state(false);
	const onAddTicket = () => (addingTicket = true);
</script>

<svelte:head>
	{#if entry != null}
		<meta property="og:image" content={createPublicUrl(previewUrlOrStandIn(entry))} />
	{/if}
</svelte:head>

{#if entry != null}
	<main
		class="gap-sm px-sm pt-sm md:gap-xl md:px-xl md:pt-xl flex w-full max-w-(--breakpoint-lg) flex-col"
	>
		<HeaderSection
			{entry}
			{user}
			bind:isVoted
			{isOpenForVoting}
			{ticketRevoked}
			{voteTicket}
			{onAddTicket}
		/>
		<MediaSection {entry} />
		<InfoSection
			{entry}
			{user}
			bind:isVoted
			{isOpenForVoting}
			{voteCount}
			{voteTicket}
			{onAddTicket}
		/>
		<ReactionsSection reactions={entry.reactions} />
		<!-- TODO More work/related grid -->
	</main>
	<TicketDialog bind:isOpen={addingTicket} form={data.ticketForm} action="/profile?/addTicket" />
{:else}
	<main class="flex h-full w-full items-center justify-center">
		<h2>{$t('Entry not found')}</h2>
	</main>
{/if}
