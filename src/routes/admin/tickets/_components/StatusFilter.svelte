<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import StyledSelect from '#lib/components/Form/StyledSelect.svelte';
	import { ticketStatus } from '#lib/types/ticketStatus';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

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

		const params = new SvelteURLSearchParams(page.url.searchParams.toString());
		if (status && status !== 'all') params.set('status', status);
		else params.delete('status');
		params.delete('page');
		// @ts-expect-error TODO: Find correct solution to use resolve with search params
		goto(resolve(`${page.url.pathname}?${params.toString()}`), { replace: true });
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
