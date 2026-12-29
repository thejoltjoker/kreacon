<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TicketRevokedBadge from './TicketRevokedBadge.svelte';
	import { entryFixture } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/App/TicketRevokedBadge',
		component: TicketRevokedBadge,
		args: { entryId: entryFixture.id }
	});
</script>

<Story name="Default">
	{#snippet template(args)}
		<div class="relative h-16 w-48">
			<TicketRevokedBadge {...args} />
		</div>
	{/snippet}
</Story>
