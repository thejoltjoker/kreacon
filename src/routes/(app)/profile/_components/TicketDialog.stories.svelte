<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TicketDialog from './TicketDialog.svelte';
	import { ticketFormFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Profile/TicketDialog',
		component: TicketDialog,
		args: { isOpen: true, form: ticketFormFixture },
		parameters: { layout: 'fullscreen', docs: { story: { inline: false } } }
	});
</script>

<Story name="Default" />

<Story
	name="Error"
	args={{
		form: {
			...ticketFormFixture,
			errors: { id: ['Ticket ID is required'] },
			message: { status: 'error', text: 'We could not find that ticket' }
		}
	}}
/>

<Story
	name="Success"
	args={{
		form: {
			...ticketFormFixture,
			data: { id: 'KRC-2025-0001' },
			message: { status: 'success', text: 'Ticket added to your profile' }
		}
	}}
/>
