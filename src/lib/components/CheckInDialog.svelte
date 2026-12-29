<script lang="ts">
	import { t } from '#lib/i18n';
	import DumbDialog from './DumbDialog.svelte';

	let { eventName, open = $bindable(true) }: { eventName: string; open?: boolean } = $props();
</script>

<DumbDialog bind:open title={$t("You're checked in")}>
	{#snippet description()}
		<p data-testid="check-in-dialog">
			{$t("You've got a Ticket for")}
			<strong>{eventName}</strong>{$t(': you can submit Entries and Vote')}
		</p>
	{/snippet}
</DumbDialog>
