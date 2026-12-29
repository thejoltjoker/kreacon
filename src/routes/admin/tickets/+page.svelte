<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import AlertDialog from '#lib/components/AlertDialog.svelte';
	import Button from '#lib/components/Button.svelte';
	import { CopyIcon, PlusIcon, RotateCcwIcon, TicketXIcon } from '@lucide/svelte';
	import EventCombobox from '../../(app)/entries/_components/EventCombobox.svelte';
	import EntityFilterBar from '../_components/EntityFilterBar.svelte';
	import EntityList from '../_components/EntityList.svelte';
	import TicketOriginField from '../_components/customFields/TicketOriginField.svelte';
	import TicketStatusField from '../_components/customFields/TicketStatusField.svelte';
	import IssueTicketDialog from './_components/IssueTicketDialog.svelte';
	import OriginFilter from './_components/OriginFilter.svelte';
	import StatusFilter from './_components/StatusFilter.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	type TicketRow = Omit<PageData['tickets'][number], 'event'> & {
		username: string;
		email: string;
		event: string;
		revokedBy: string;
	};

	let ticketToRevoke: TicketRow | null = $state(null);
	let showConfirmDialog = $state(false);
	let showIssueDialog = $state(false);

	const items = $derived(
		data.tickets.map((ticket): TicketRow => ({
			...ticket,
			username: ticket.user.username,
			email: ticket.user.email,
			event: ticket.event.name,
			revokedBy: ticket.revokedByUser?.username ?? ''
		}))
	);

	const handleCopyDetails = (value: TicketRow) => {
		const details = JSON.stringify({
			id: value.id,
			code: value.code,
			event: value.event,
			email: value.email,
			username: value.username,
			status: value.status,
			origin: value.origin,
			revokedAt: value.revokedAt,
			revokedBy: value.revokedBy
		});

		navigator.clipboard.writeText(details);
	};

	const handleRevoke = async (ticket: TicketRow) => {
		await fetch(`/admin/tickets/${ticket.id}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: 'revoked' })
		});
		showConfirmDialog = false;
		ticketToRevoke = null;
		await invalidateAll();
	};

	const handleRestore = async (ticket: TicketRow) => {
		await fetch(`/admin/tickets/${ticket.id}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: 'active' })
		});
		await invalidateAll();
	};
</script>

<EntityFilterBar entityName="tickets">
	{#snippet buttons()}
		<Button
			variant="outline"
			icon={PlusIcon}
			onclick={() => {
				showIssueDialog = true;
			}}
		>
			Issue ticket
		</Button>

		<StatusFilter />
		<OriginFilter />
		<EventCombobox
			items={data.events.map((event) => ({
				label: event.name,
				value: event.id.toString()
			}))}
		/>
	{/snippet}
</EntityFilterBar>
<EntityList
	{items}
	fields={[
		{ name: 'code', minScreen: 'all', sortable: false },
		{ name: 'event', minScreen: 'md', sortable: false },
		{ name: 'email', minScreen: 'lg', sortable: false },
		{ name: 'username', minScreen: 'sm', sortable: false },
		{ name: 'origin', minScreen: 'sm', sortable: false, customField: TicketOriginField },
		{ name: 'status', minScreen: 'all', sortable: false, customField: TicketStatusField }
	]}
	actions={[
		{ label: 'Copy details', icon: CopyIcon, onClick: handleCopyDetails },
		{
			label: 'Revoke',
			icon: TicketXIcon,
			onClick: (value) => {
				ticketToRevoke = value;
				showConfirmDialog = true;
			},
			class: 'text-destructive',
			isHidden: (ticket: TicketRow) => ticket.status === 'revoked'
		},
		{
			label: 'Restore',
			icon: RotateCcwIcon,
			onClick: (value) => handleRestore(value),
			isHidden: (ticket: TicketRow) => ticket.status !== 'revoked'
		}
	]}
	pagination={data.pagination}
/>

{#if ticketToRevoke}
	<AlertDialog
		bind:open={showConfirmDialog}
		variant="destructive"
		confirmText="Revoke"
		onConfirm={() => {
			if (ticketToRevoke) handleRevoke(ticketToRevoke);
		}}
		onCancel={() => {
			ticketToRevoke = null;
		}}
	>
		{#snippet title()}
			Revoke ticket
		{/snippet}
		{#snippet description()}
			Are you sure you want to revoke <span class="font-bold">
				{ticketToRevoke?.username}
			</span>'s ticket for <span class="font-bold">{ticketToRevoke?.event}</span>?<br />
			<span class="text-shade-400 font-mono text-sm">Code: {ticketToRevoke?.code}</span>
			<br />
			<br />
			<span class="text-shade-400">
				The User will not be able to submit Entries for this Event until the Ticket is restored.
			</span>
		{/snippet}
	</AlertDialog>
{/if}

{#if showIssueDialog}
	<IssueTicketDialog
		bind:isOpen={showIssueDialog}
		form={data.issueForm}
		users={data.issueUsers}
		events={data.events}
	/>
{/if}
