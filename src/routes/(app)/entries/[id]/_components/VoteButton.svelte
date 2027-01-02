<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/Button.svelte';
	import { Tooltip } from 'bits-ui';
	import { t } from '#lib/i18n';
	import { TICKET_REVOKED_OWNER_MESSAGE } from '#lib/entryVisibility';
	let {
		isSignedIn,
		id,
		isVoted = $bindable(),
		isOpenForVoting = $bindable(),
		voteTicket = 'allowed',
		eventName = '',
		onAddTicket
	}: {
		isSignedIn: boolean;
		id: string;
		isVoted: boolean;
		isOpenForVoting: boolean;
		voteTicket?: 'allowed' | 'missing' | 'revoked';
		eventName?: string;
		onAddTicket?: () => void;
	} = $props();

	const handleSubmit = () => {
		isVoted = !isVoted;
	};
</script>

{#if isVoted && !isOpenForVoting}
	<Button variant="muted" name="vote" class="vote-button">{$t('Voted')}</Button>
{:else if isVoted}
	<form method="POST" action="?/unvote" use:enhance={handleSubmit}>
		<Button type="submit" name="unvote" variant="muted" class="vote-button">{$t('Voted')}</Button>
	</form>
{:else if isSignedIn && isOpenForVoting && voteTicket === 'revoked'}
	<p class="vote-ticket-revoked text-destructive text-sm font-bold">
		{$t(TICKET_REVOKED_OWNER_MESSAGE)}
	</p>
{:else if isSignedIn && isOpenForVoting && voteTicket === 'missing'}
	<div class="vote-needs-ticket gap-sm flex flex-wrap items-center">
		<p class="text-sm">{$t('Voting needs a Ticket for {eventName}', { eventName })}</p>
		<Button variant="outline" onclick={onAddTicket}>{$t('Add ticket')}</Button>
	</div>
{:else if isSignedIn && isOpenForVoting}
	<form method="POST" action="?/vote" use:enhance={handleSubmit}>
		<Button type="submit" name="vote" class="vote-button">{$t('Vote')}</Button>
	</form>
{:else if isSignedIn && !isOpenForVoting}
	<Button variant="muted" name="vote" class="vote-button">{$t('Closed')}</Button>
{:else}
	<Tooltip.Provider>
		<Tooltip.Root>
			<Tooltip.Trigger>
				<Button href="/login?redirect=/entries/{id}">{$t('Vote')}</Button>
			</Tooltip.Trigger>
			<Tooltip.Content sideOffset={5}>
				<div class="bg-muted-background z-30 rounded-md px-3 py-2 text-sm shadow-md">
					{$t('Sign in to vote')}
				</div>
			</Tooltip.Content>
		</Tooltip.Root>
	</Tooltip.Provider>
{/if}
