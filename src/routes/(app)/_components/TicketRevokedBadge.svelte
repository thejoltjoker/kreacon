<script lang="ts">
	import Badge from '#lib/components/Badge.svelte';
	import { t } from '#lib/i18n';

	interface Props {
		entryId: string;
	}

	let { entryId }: Props = $props();
</script>

<div class="right-sm top-sm absolute z-30">
	<Badge variant="destructive" id={`entry-ticket-revoked-${entryId}`} class="uppercase">
		{$t('Ticket revoked')}
	</Badge>
</div>
