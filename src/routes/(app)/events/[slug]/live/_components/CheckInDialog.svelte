<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import DumbDialog from '#lib/components/DumbDialog.svelte';
	import { t } from '#lib/i18n';

	let { eventName, open = $bindable(true) }: { eventName: string; open?: boolean } = $props();
</script>

<DumbDialog bind:open title={$t("You're checked in")}>
	{#snippet description()}
		<div class="gap-md flex flex-col" data-testid="companion-check-in-dialog">
			<p>
				{$t("You're on the")}
				<strong>{eventName}</strong>
				{$t('network, so you got a Ticket. You can vote now.')}
			</p>
			<Button class="w-full" onclick={() => (open = false)}>{$t('Start voting')}</Button>
		</div>
	{/snippet}
</DumbDialog>
