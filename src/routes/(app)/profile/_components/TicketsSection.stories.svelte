<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TicketsSection from './TicketsSection.svelte';
	import { profileTicketFixtures, ticketFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Profile/TicketsSection',
		component: TicketsSection,
		args: { tickets: profileTicketFixtures, form: ticketFormFixture }
	});
</script>

<Story name="Default" />

<Story name="Empty" args={{ tickets: [] }} />

<Story
	name="Long event name"
	args={{
		tickets: [
			{
				...profileTicketFixtures[0],
				event: {
					...profileTicketFixtures[0].event,
					name: 'Kreacon International Digital Arts and Creative Coding Festival 2025'
				}
			}
		]
	}}
/>
