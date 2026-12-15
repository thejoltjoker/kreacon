<script lang="ts">
	import Combobox from '#lib/components/Combobox.svelte';
	import DumbSelect from '#lib/components/Form/DumbSelect.svelte';
	import { Label } from 'bits-ui';

	interface Props {
		eventItems: { label: string; value: string }[];
		userItems: { label: string; value: string }[];
		eventValue: string | undefined;
		userValue: string | undefined;
		userComboboxKey: number;
		userLocked: boolean;
		noEligibleEvents: boolean;
		eventError: string[] | undefined;
		userError: string[] | undefined;
		onEventChange: (value: string | undefined) => void;
		onUserChange: (value: string | undefined) => void;
	}

	let {
		eventItems,
		userItems,
		eventValue,
		userValue,
		userComboboxKey,
		userLocked,
		noEligibleEvents,
		eventError,
		userError,
		onEventChange,
		onUserChange
	}: Props = $props();
</script>

<div class="gap-xs flex flex-col">
	<Label.Root class="font-bold" for="issue-event">Event</Label.Root>
	<DumbSelect
		type="single"
		items={eventItems}
		placeholder={noEligibleEvents ? 'No eligible events' : 'Select an event'}
		value={eventValue}
		disabled={noEligibleEvents}
		contentProps={{ class: 'z-60' }}
		onValueChange={onEventChange}
	/>
	{#if noEligibleEvents}
		<p class="text-foreground-alt text-sm">
			This user already holds an active ticket for every event.
		</p>
	{:else if eventError}
		<p class="text-error text-sm">{eventError}</p>
	{/if}
</div>

<div class="gap-xs flex flex-col">
	<Label.Root class="font-bold" for="issue-user">User</Label.Root>
	{#key userComboboxKey}
		<Combobox
			type="single"
			items={userItems}
			placeholder="Select a user"
			value={userValue}
			disabled={userLocked}
			contentProps={{ class: 'z-60' }}
			onValueChange={onUserChange}
		/>
	{/key}
	{#if userError}
		<p class="text-error text-sm">{userError}</p>
	{/if}
</div>
