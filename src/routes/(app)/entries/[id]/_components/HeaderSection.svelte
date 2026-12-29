<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Badge from '#lib/components/Badge.svelte';
	import { formatRelativeTime } from '#lib/helpers/formatRelativeTime';
	import { t } from '#lib/i18n';
	import { TICKET_REVOKED_OWNER_MESSAGE } from '#lib/entryVisibility';
	import { type PageData } from '../$types';
	import DeleteButton from './DeleteButton.svelte';
	import VoteButton from './VoteButton.svelte';

	let {
		entry,
		isVoted = $bindable(),
		user,
		isOpenForVoting = $bindable(),
		ticketRevoked = false,
		voteTicket = 'allowed',
		onAddTicket
	}: {
		entry: NonNullable<PageData['entry']>;
		isVoted: boolean;
		user: NonNullable<PageData['user']>;
		isOpenForVoting: boolean;
		ticketRevoked?: boolean;
		voteTicket?: 'allowed' | 'missing' | 'revoked';
		onAddTicket?: () => void;
	} = $props();
	let isOwner = $derived(user?.username === entry?.user?.username);
</script>

<section id="entry-header" class="gap-sm md:gap-xl flex flex-col">
	{#if isOwner && ticketRevoked}
		<p id="entry-ticket-revoked" class="text-destructive font-bold">
			{$t(TICKET_REVOKED_OWNER_MESSAGE)}
		</p>
	{/if}
	<div class="gap-xs flex flex-wrap items-center justify-between">
		<div id="entry-header-title" class="gap-xs inline-flex items-center">
			<h1 class="text-2xl font-bold">
				{entry.title}
			</h1>

			{#if isOwner && ticketRevoked}
				<Badge size="lg" variant="destructive" class="uppercase">{$t('Ticket revoked')}</Badge>
			{:else if isOwner}
				{#if entry.status === 'rejected'}
					<Badge size="lg" variant="destructive">{entry.status.toUpperCase()}</Badge>
				{:else if entry.status === 'published'}
					<Badge size="lg" variant="primary">{entry.status.toUpperCase()}</Badge>
				{:else if entry.status === 'pending'}
					<Badge size="lg" variant="tertiary">{entry.status.toUpperCase()}</Badge>
				{/if}
			{/if}
		</div>
		<a href={`/entries?category=${entry.category.id}`}>
			<h2
				id="entry-header-category"
				class="text-secondary hover:text-tertiary text-xl transition-colors"
			>
				{entry.category.name}
			</h2>
		</a>
	</div>

	<!-- Author info -->
	<div class="flex w-full items-center justify-between">
		<a id="entry-author" href={`/users/${entry.user?.username}`} class="flex items-center gap-4">
			<Avatar
				src={entry.user?.avatar?.url ?? ''}
				username={entry.user?.username ?? 'Unknown'}
				class="h-12 w-12"
			/>
			<div class="flex flex-col">
				<h3 class="text-lg font-bold">{entry.user?.username}</h3>
				<span class="text-shade-300 text-sm">
					{formatRelativeTime(entry.createdAt)}
				</span>
			</div>
		</a>
		<div id="entry-header-actions" class="flex items-center gap-3">
			<!-- 
                <Button variant="outline" size="icon" title="React">
                    <SmilePlusIcon />
                </Button>
            -->

			{#if user?.username === entry.user?.username}
				<DeleteButton {user} {entry} />
			{:else}
				<VoteButton
					isSignedIn={user != null}
					id={entry.id}
					bind:isVoted
					{isOpenForVoting}
					{voteTicket}
					eventName={entry.event.name}
					{onAddTicket}
				/>
			{/if}
		</div>
	</div>
</section>
