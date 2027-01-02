<script lang="ts">
	import { t } from '#lib/i18n';
	import Button from '#lib/components/Button.svelte';
	import DumbInput from '#lib/components/Form/DumbInput.svelte';
	import { isValidIpv4Cidr } from '#lib/events/venueNetwork';
	import type { ZCreateEventSchema } from '#lib/schemas/eventSchema';
	import { PlusIcon } from '@lucide/svelte';
	import { getContext } from 'svelte';
	import type { Infer, SuperForm } from 'sveltekit-superforms/client';

	let { clientAddress }: { clientAddress: string } = $props();

	const superform = getContext<SuperForm<Infer<ZCreateEventSchema>>>('superform');
	if (superform == null) {
		throw new Error('Failed to load form context');
	}
	const { form } = superform;

	let text = $state($form.venueNetwork.join('\n'));

	const sync = () => {
		$form.venueNetwork = text
			.split('\n')
			.map((line) => line.trim())
			.filter((line) => line.length > 0);
	};

	const addCurrentIp = () => {
		const cidr = `${clientAddress}/32`;
		if (!$form.venueNetwork.includes(cidr)) {
			text = [text.trimEnd(), cidr].filter((line) => line.length > 0).join('\n');
			sync();
		}
	};

	const invalid = $derived($form.venueNetwork.filter((cidr) => !isValidIpv4Cidr(cidr)));
</script>

<div class="gap-xs flex flex-col">
	<div class="flex items-center justify-between">
		<h3>{$t('Venue network')}</h3>
		<Button type="button" icon={PlusIcon} variant="outline" onclick={addCurrentIp}>
			{$t('Add my current IP')}
		</Button>
	</div>
	<p class="text-muted-foreground text-sm">
		{$t('IPv4 CIDRs, one per line. Check-in uses them to recognise the venue.')}
	</p>
	<DumbInput
		type="textarea"
		name="venueNetworkText"
		aria-label={$t('Venue network')}
		rows={3}
		bind:value={text}
		oninput={sync}
	/>
	{#each invalid as cidr (cidr)}
		<p class="text-destructive text-sm">
			{$t('Enter an IPv4 CIDR such as 203.0.113.0/24')}: {cidr}
		</p>
	{/each}
</div>
