<script lang="ts">
	import { t } from '#lib/i18n';
	import type { ViewerNotice as Notice } from '#lib/live/companion';
	import { CheckIcon, CircleIcon } from '@lucide/svelte';
	import ViewerNotice from './ViewerNotice.svelte';

	let {
		checks,
		notice,
		returnTo,
		onAddTicket
	}: {
		checks: { signedIn: boolean; verified: boolean; ticket: boolean };
		notice: Notice | null;
		returnTo: string;
		onAddTicket: () => void;
	} = $props();

	const items = $derived([
		{ label: $t('Signed in'), ok: checks.signedIn },
		{ label: $t('Email verified'), ok: checks.verified },
		{ label: $t('Ticket'), ok: checks.ticket }
	]);
</script>

<ul class="gap-xs flex w-full flex-col text-left">
	{#each items as item (item.label)}
		<li class="gap-xs flex items-center">
			{#if item.ok}
				<CheckIcon class="size-5 text-green-500" />
			{:else}
				<CircleIcon class="text-shade-400 size-5" />
			{/if}
			<span class={item.ok ? '' : 'text-shade-300'}>{item.label}</span>
		</li>
	{/each}
</ul>
{#if notice}
	<div class="w-full text-left">
		<ViewerNotice {notice} {returnTo} {onAddTicket} />
	</div>
{:else}
	<p class="text-shade-300">
		{$t("You're all set. Keep this page open: it follows the big screen.")}
	</p>
{/if}
