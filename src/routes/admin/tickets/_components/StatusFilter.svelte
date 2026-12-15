<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { adminTicketsHref, ticketStatusSearchParams } from '#lib/admin/ticketStatusSearch';
	import StyledSelect from '#lib/components/Form/StyledSelect.svelte';
	import { ticketStatus } from '#lib/types/ticketStatus';

	const items = [
		{ value: 'all', label: 'All' },
		...ticketStatus.map((status) => ({
			value: status,
			label: status.charAt(0).toUpperCase() + status.slice(1)
		}))
	];

	let value = $state(page.url.searchParams.get('status') || 'all');

	const selectedLabel = $derived(items.find((item) => item.value === value)?.label);

	const handleStatusChange = (status: string) => {
		value = status || 'all';
		const href = adminTicketsHref(
			ticketStatusSearchParams(page.url.searchParams.toString(), value)
		);
		// @ts-expect-error resolve does not accept dynamic search-param hrefs
		goto(resolve(href), { replace: true });
	};
</script>

<StyledSelect
	type="single"
	bind:value
	{items}
	placeholder="Filter by status"
	customLabel={`Status: ${selectedLabel ?? 'All'}`}
	ariaLabel="Filter by status"
	allowDeselect={false}
	onValueChange={handleStatusChange}
	class="w-44 font-bold"
/>
