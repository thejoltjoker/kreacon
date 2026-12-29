<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import IssueTicketFormFields from './IssueTicketFormFields.svelte';
	import { adminEventFixtures, adminIssueUserFixtures } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Tickets/IssueTicketFormFields',
		component: IssueTicketFormFields,
		args: {
			eventItems: adminEventFixtures.map((e) => ({ label: e.name, value: String(e.id) })),
			userItems: adminIssueUserFixtures.map((u) => ({
				label: `${u.username} (${u.email})`,
				value: u.id
			})),
			eventValue: undefined,
			userValue: undefined,
			userComboboxKey: 0,
			userLocked: false,
			noEligibleEvents: false,
			eventError: undefined,
			userError: undefined,
			onEventChange: () => {},
			onUserChange: () => {}
		}
	});
</script>

<Story name="Empty" />

<Story name="Filled" args={{ eventValue: '1', userValue: adminIssueUserFixtures[0].id }} />

<Story name="User locked" args={{ userLocked: true, userValue: adminIssueUserFixtures[0].id }} />

<Story name="No eligible events" args={{ noEligibleEvents: true, eventItems: [] }} />

<Story name="Errors" args={{ eventError: ['Select an event'], userError: ['Select a user'] }} />
