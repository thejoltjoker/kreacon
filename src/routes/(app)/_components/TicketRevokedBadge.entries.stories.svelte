<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TicketRevokedBadge from './TicketRevokedBadge.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Entries/TicketRevokedBadge',
		component: TicketRevokedBadge,
		args: { entryId: 'entry00001' }
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<div class="relative h-24 w-48">
			<TicketRevokedBadge {...args} />
		</div>
	{/snippet}
</Story>
