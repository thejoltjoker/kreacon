<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import DialogCloseButton from '#lib/components/DialogCloseButton.svelte';
	import { issueTicketSchema } from '#lib/schemas/issueTicketSchema';
	import {
		isUserEligibleForEvent,
		nextEventIdAfterUserChange,
		nextUserIdAfterEventChange
	} from '#lib/tickets/issueEligibility';
	import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
	import { Dialog, Separator } from 'bits-ui';
	import { untrack } from 'svelte';
	import { superForm, type Infer, type SuperValidated } from 'sveltekit-superforms';
	import IssueTicketFormFields from './IssueTicketFormFields.svelte';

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

	let userComboboxKey = $state(0);

	$effect(() => {
		if (!isOpen) return;
		const preselected = preselectedUserId;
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

	const eventItems = $derived.by(() => {
		const userId = selectedUserId;
		return events
			.filter((event) => (userId ? isUserEligibleForEvent(users, userId, event.id) : true))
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
				if (lockedId && user.id === lockedId) return true;
				if (eventId == null) return true;
				return isUserEligibleForEvent(users, user.id, eventId);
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
		const cleared = nextUserIdAfterEventChange({
			userLocked,
			currentUserId: $issueForm.userId,
			nextEventId,
			users
		});
		if (cleared !== undefined) $issueForm.userId = cleared;
	};

	const handleUserChange = (value: string | undefined) => {
		if (userLocked) return;
		const nextUserId = value ?? '';
		$issueForm.userId = nextUserId;
		const clearedEvent = nextEventIdAfterUserChange({
			userLocked: false,
			nextUserId,
			eventId: selectedEventId,
			users
		});
		if (clearedEvent !== undefined) $issueForm.eventId = clearedEvent;
	};

	const closeDialog = () => {
		isOpen = false;
	};
</script>

<Dialog.Root bind:open={isOpen}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/80" />
		<Dialog.Content
			class="card border-muted-foreground bg-bg fixed top-1/2 left-1/2 z-50 w-full max-w-(--mw-dialog-mobile) -translate-x-1/2 -translate-y-1/2 overflow-hidden border p-0 shadow-lg outline-none sm:max-w-(--breakpoint-sm) md:w-full"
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

					<IssueTicketFormFields
						{eventItems}
						{userItems}
						{eventValue}
						userValue={$issueForm.userId || undefined}
						{userComboboxKey}
						{userLocked}
						{noEligibleEvents}
						eventError={$issueErrors.eventId}
						userError={$issueErrors.userId}
						onEventChange={handleEventChange}
						onUserChange={handleUserChange}
					/>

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
				<DialogCloseButton />
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
