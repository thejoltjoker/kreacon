<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import { t } from '#lib/i18n';
	import type { ViewerNotice } from '#lib/live/companion';

	let {
		notice,
		returnTo,
		onAddTicket
	}: { notice: ViewerNotice; returnTo: string; onAddTicket: () => void } = $props();

	const query = $derived(`?redirect=${encodeURIComponent(returnTo)}`);
</script>

<div class="p-md bg-muted-background gap-xs flex flex-col rounded-md" data-testid="viewer-notice">
	{#if notice === 'sign-in'}
		<p class="font-bold">{$t('Sign in to vote and react')}</p>
		<p class="text-shade-300 text-sm">
			{$t("You'll come straight back here. On the venue network you get a Ticket automatically.")}
		</p>
		<div class="gap-xs grid grid-cols-2">
			<Button href="/login{query}">{$t('Sign in')}</Button>
			<Button variant="outline" href="/register{query}">{$t('Create account')}</Button>
		</div>
	{:else if notice === 'verify'}
		<p class="font-bold">{$t('Verify your email to vote and react')}</p>
		<p class="text-shade-300 text-sm">
			{$t('We sent a link to your inbox. Open it, then come back here.')}
		</p>
	{:else if notice === 'no-ticket'}
		<p class="font-bold">{$t('Join the venue Wi-Fi to vote')}</p>
		<p class="text-shade-300 text-sm">
			{$t(
				'Voting needs a Ticket. Connect to the Beacon network and reload, or add a Ticket. You can still react.'
			)}
		</p>
		<Button variant="outline" class="mt-xs" onclick={onAddTicket}>{$t('Add ticket')}</Button>
	{:else if notice === 'revoked'}
		<p class="font-bold">{$t('Your Ticket for this Event was revoked')}</p>
		<p class="text-shade-300 text-sm">{$t('You can still react.')}</p>
	{:else}
		<p class="text-shade-300 text-sm">{$t('Voting is closed.')}</p>
	{/if}
</div>
