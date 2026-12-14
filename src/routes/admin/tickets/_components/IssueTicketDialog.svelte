<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import DumbSelect from '#lib/components/Form/DumbSelect.svelte';
	import { Dialog, Label, Separator } from 'bits-ui';
	import { XIcon } from '@lucide/svelte';
	import { superForm } from 'sveltekit-superforms';
	import type { PageData } from '../$types';

	interface Props {
		isOpen: boolean;
		form: PageData['issueForm'];
		users: PageData['issueUsers'];
		events: PageData['events'];
	}

	let { isOpen = $bindable(), form, users, events }: Props = $props();

	const {
		form: issueForm,
		errors: issueErrors,
		enhance: issueEnhance,
		message: issueMessage,
		reset: resetForm
	} = superForm(form, {
		id: 'issueForm',
		resetForm: true,
		invalidateAll: true,
		dataType: 'json'
	});

	$effect(() => {
		if (isOpen) {
			resetForm();
		}
	});

	const eventItems = $derived(
		events.map((event) => ({
			label: event.name,
			value: event.id.toString()
		}))
	);

	const selectedEventId = $derived($issueForm.eventId ? Number($issueForm.eventId) : undefined);

	const userItems = $derived.by(() => {
		const eventId = selectedEventId;
		return users
			.filter((user) => {
				if (eventId == null) return true;
				const hasActive = user.tickets.some(
					(ticket) => ticket.eventId === eventId && ticket.status === 'active'
				);
				return !hasActive;
			})
			.map((user) => ({
				label: `${user.username} (${user.email})`,
				value: user.id
			}));
	});

	const eventValue = $derived($issueForm.eventId ? String($issueForm.eventId) : undefined);
</script>

<Dialog.Root bind:open={isOpen}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/80" />
		<Dialog.Content
			class="card border-muted-foreground bg-bg fixed top-1/2 left-1/2 z-50 w-full max-w-[94%] -translate-x-1/2 -translate-y-1/2 overflow-hidden border p-0 shadow-lg outline-none sm:max-w-(--breakpoint-sm) md:w-full"
		>
			<form method="POST" action="?/issue" use:issueEnhance>
				<Dialog.Title
					class="h-form bg-muted-background flex w-full flex-col items-center justify-center font-bold"
				>
					Issue ticket
				</Dialog.Title>
				<Separator.Root class="bg-divider h-px" />

				<div class="gap-xl p-xl flex flex-col">
					<Dialog.Description class="text-foreground-alt">
						Issue an active Ticket to a User for an Event. No external validation.
					</Dialog.Description>

					<div class="gap-xs flex flex-col">
						<Label.Root class="font-bold" for="issue-event">Event</Label.Root>
						<DumbSelect
							type="single"
							items={eventItems}
							placeholder="Select an event"
							value={eventValue}
							contentProps={{ class: 'z-60' }}
							onValueChange={(value: string | undefined) => {
								$issueForm.eventId = value ? Number(value) : 0;
								$issueForm.userId = '';
							}}
						/>
						{#if $issueErrors.eventId}
							<p class="text-error text-sm">{$issueErrors.eventId}</p>
						{/if}
					</div>

					<div class="gap-xs flex flex-col">
						<Label.Root class="font-bold" for="issue-user">User</Label.Root>
						<DumbSelect
							type="single"
							items={userItems}
							placeholder="Select a user"
							value={$issueForm.userId || undefined}
							contentProps={{ class: 'z-60' }}
							onValueChange={(value: string | undefined) => {
								$issueForm.userId = value ?? '';
							}}
						/>
						{#if $issueErrors.userId}
							<p class="text-error text-sm">{$issueErrors.userId}</p>
						{/if}
					</div>

					{#if $issueMessage?.status === 'error'}
						<p class="text-error">{$issueMessage.text}</p>
					{:else if $issueMessage?.status === 'success'}
						<p class="text-success">{$issueMessage.text}</p>
					{/if}

					<div class="flex w-full justify-end">
						{#if $issueMessage?.status === 'success'}
							<Button
								type="button"
								variant="outline"
								onclick={() => {
									isOpen = false;
								}}
							>
								Done
							</Button>
						{:else}
							<Button type="submit">Issue</Button>
						{/if}
					</div>
				</div>
				<Dialog.Close
					class="focus-visible:ring-foreground size-form focus-visible:ring-offset-bg absolute top-0 right-0 rounded-md focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-98"
				>
					<div class="flex items-center justify-center">
						<XIcon class="text-foreground size-5" />
						<span class="sr-only">Close</span>
					</div>
				</Dialog.Close>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
