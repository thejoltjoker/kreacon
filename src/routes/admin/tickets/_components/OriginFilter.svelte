<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { adminTicketsHref, ticketOriginSearchParams } from '#lib/admin/ticketStatusSearch';
	import StyledSelect from '#lib/components/Form/StyledSelect.svelte';
	import { t } from '#lib/i18n';
	import { ticketOrigin } from '#lib/types/ticketOrigin';

	const originLabelKeys = { booking: 'booking', issue: 'issued', check_in: 'check_in' } as const;

	const items = $derived([
		{ value: 'all', label: $t('all') },
		...ticketOrigin.map((origin) => ({ value: origin, label: $t(originLabelKeys[origin]) }))
	]);

	let value = $state(page.url.searchParams.get('origin') || 'all');

	const selectedLabel = $derived(items.find((item) => item.value === value)?.label);

	const handleOriginChange = (origin: string) => {
		value = origin || 'all';
		const href = adminTicketsHref(
			ticketOriginSearchParams(page.url.searchParams.toString(), value)
		);
		// @ts-expect-error resolve does not accept dynamic search-param hrefs
		goto(resolve(href), { replace: true });
	};
</script>

<StyledSelect
	type="single"
	bind:value
	{items}
	placeholder={$t('filter_by_origin')}
	customLabel={`${$t('origin')}: ${selectedLabel ?? $t('all')}`}
	ariaLabel={$t('filter_by_origin')}
	allowDeselect={false}
	onValueChange={handleOriginChange}
	class="w-44 font-bold"
/>
