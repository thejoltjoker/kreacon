<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import Combobox from '#lib/components/Combobox.svelte';
	import DumbSelect from '#lib/components/Form/DumbSelect.svelte';
	import { issueTicketSchema } from '#lib/schemas/issueTicketSchema';
	import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
	import { Dialog, Label, Separator } from 'bits-ui';
	import { XIcon } from '@lucide/svelte';
	import { untrack } from 'svelte';
	import { superForm, type Infer, type SuperValidated } from 'sveltekit-superforms';

	type IssueUser = {
		id: string;
		username: string;
		email: string;
		tickets: { eventId: number; status: string }[];
	};

	interface Props {
		isOpen: boolean;
		form: SuperValidated<Infer<typeof issueTicketSchema>, SuperFormMessage>;
		users: IssueUser[];
		events: { id: number; name: string }[];
		preselectedUserId?: string;
	}

	let { isOpen = $bindable(), form, users, events, preselectedUserId }: Props = $props();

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

	// Remount the user Combobox after preselect so its input defaultValue picks up the label.
	let userComboboxKey = $state(0);

	$effect(() => {
		if (!isOpen) return;
		const preselected = preselectedUserId;
		// resetForm / key bump write state the effect must not subscribe to
		untrack(() => {
			resetForm();
			if (preselected) {
				$issueForm.userId = preselected;
			}
			userComboboxKey += 1;
		});
	});

	const selectedEventId = $derived($issueForm.eventId ? Number($issueForm.eventId) : undefined);
	const selectedUserId = $derived($issueForm.userId || undefined);
	const userLocked = $derived(!!preselectedUserId);

	const isUserEligibleForEvent = (userId: string, eventId: number) => {
		const selected = users.find((user) => user.id === userId);
		if (!selected) return false;
		return !selected.tickets.some(
			(ticket) => ticket.eventId === eventId && ticket.status === 'active'
		);
	};

	const eventItems = $derived.by(() => {
		const userId = selectedUserId;
		return events
			.filter((event) => (userId ? isUserEligibleForEvent(userId, event.id) : true))
			.map((event) => ({
				label: event.name,
				value: event.id.toString()
			}));
	});

	const noEligibleEvents = $derived(!!selectedUserId && eventItems.length === 0);

	const userItems = $derived.by(() => {
		const eventId = selectedEventId;
		const lockedId = preselectedUserId;
		return users
			.filter((user) => {
				// Keep a locked preselected user visible even if ineligible for the event
				if (lockedId && user.id === lockedId) return true;
				if (eventId == null) return true;
				return isUserEligibleForEvent(user.id, eventId);
			})
			.map((user) => ({
				label: `${user.username} (${user.email})`,
				value: user.id
			}));
	});

	const eventValue = $derived($issueForm.eventId ? String($issueForm.eventId) : undefined);

	const handleEventChange = (value: string | undefined) => {
		const nextEventId = value ? Number(value) : undefined;
		$issueForm.eventId = nextEventId ?? 0;
		// Keep a locked preselected user; otherwise clear if ineligible
		if (
			!userLocked &&
			$issueForm.userId &&
			nextEventId != null &&
			!isUserEligibleForEvent($issueForm.userId, nextEventId)
		) {
			$issueForm.userId = '';
		}
	};

	const handleUserChange = (value: string | undefined) => {
		if (userLocked) return;
		const nextUserId = value ?? '';
		$issueForm.userId = nextUserId;
		const eventId = selectedEventId;
		if (nextUserId && eventId != null && !isUserEligibleForEvent(nextUserId, eventId)) {
			$issueForm.eventId = 0;
		}
	};

	const closeDialog = () => {
		isOpen = false;
	};
</script>

<!-- fallow-ignore-next-line complexity -->
<Dialog.Root bind:open={isOpen}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/80" />
		<Dialog.Content
			class="card border-muted-foreground bg-bg fixed top-1/2 left-1/2 z-50 w-full max-w-[94%] -translate-x-1/2 -translate-y-1/2 overflow-hidden border p-0 shadow-lg outline-none sm:max-w-(--breakpoint-sm) md:w-full"
		>
			<form method="POST" action="/admin/tickets?/issue" use:issueEnhance>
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
							placeholder={noEligibleEvents ? 'No eligible events' : 'Select an event'}
							value={eventValue}
							disabled={noEligibleEvents}
							contentProps={{ class: 'z-60' }}
							onValueChange={handleEventChange}
						/>
						{#if noEligibleEvents}
							<p class="text-foreground-alt text-sm">
								This user already holds an active ticket for every event.
							</p>
						{:else if $issueErrors.eventId}
							<p class="text-error text-sm">{$issueErrors.eventId}</p>
						{/if}
					</div>

					<div class="gap-xs flex flex-col">
						<Label.Root class="font-bold" for="issue-user">User</Label.Root>
						{#key userComboboxKey}
							<Combobox
								type="single"
								items={userItems}
								placeholder="Select a user"
								value={$issueForm.userId || undefined}
								disabled={userLocked}
								contentProps={{ class: 'z-60' }}
								onValueChange={handleUserChange}
							/>
						{/key}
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
							<Button type="button" variant="outline" onclick={closeDialog}>Done</Button>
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
