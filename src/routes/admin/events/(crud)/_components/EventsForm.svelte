<script lang="ts">
	import { t } from '#lib/i18n';
	import Button from '#lib/components/Button.svelte';
	import Divider from '#lib/components/Divider.svelte';
	import CheckboxField from '#lib/components/Form/CheckboxField.svelte';
	import DateField from '#lib/components/Form/DateField.svelte';
	import Form from '#lib/components/Form/GenericForm.svelte';
	import TextField from '#lib/components/Form/TextField.svelte';
	import { createEventSchema, type ZCreateEventSchema } from '#lib/schemas/eventSchema';
	import type { Infer, SuperValidated } from 'sveltekit-superforms';
	import { superForm } from 'sveltekit-superforms';
	import { zod4Client } from 'sveltekit-superforms/adapters';
	import CategoriesSection from './CategoriesSection.svelte';
	import VenueNetworkSection from './VenueNetworkSection.svelte';
	import EventRulesSection from './EventRulesSection.svelte';
	import { page } from '$app/state';

	let {
		data,
		clientAddress
	}: { data: SuperValidated<Infer<ZCreateEventSchema>>; clientAddress: string } = $props();
	const superform = superForm(data, {
		validators: zod4Client(createEventSchema),
		dataType: 'json'
	});
	const { message } = superform;
</script>

<Form
	debug={false}
	{data}
	dataType="json"
	options={{ validators: zod4Client(createEventSchema), dataType: 'json' }}
	onkeydowncapture={(e) => {
		if (e.key === 'Enter') {
			e.preventDefault();
		}
	}}
>
	<TextField type="text" field="name" label="Name" />
	<TextField type="text" field="tagline" label="Tagline" />
	<TextField type="text" field="description" label="Description" />

	<CheckboxField
		field="ticketRequired"
		label={$t('Ticket required')}
		description={$t('When off, any signed-in user can submit Entries without a Ticket.')}
	/>

	<div class="gap-sm grid grid-cols-2">
		<DateField field="submissionsOpenAt" label="Submissions Open At" />
		<DateField field="submissionsCloseAt" label="Submissions Close At" />
		<DateField field="votingOpenAt" label="Voting Open At" />
		<DateField field="votingCloseAt" label="Voting Close At" />
	</div>
	<Divider />
	<EventRulesSection />
	<Divider />
	<CategoriesSection />
	<Divider />
	<VenueNetworkSection {clientAddress} />
	<Divider />
	<div class="flex justify-center">
		<Button type="submit" class="submit-button">
			{#if page.url.pathname.endsWith('/edit')}
				Update Event
			{:else}
				Create Event
			{/if}
		</Button>
	</div>
	{#if $message}
		<p class="message text-center text-red-500">{$message.text}</p>
	{/if}
</Form>
