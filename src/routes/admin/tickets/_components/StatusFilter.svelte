<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import StyledSelect from '#lib/components/Form/StyledSelect.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { ticketStatus } from '#lib/types/ticketStatus';

	const items = [
		{ value: '', label: 'All' },
		...ticketStatus.map((status) => ({
			value: status,
			label: status.charAt(0).toUpperCase() + status.slice(1)
		}))
	];

	let value = $state(page.url.searchParams.get('status') ?? '');

	const handleStatusChange = (status: string) => {
		const params = new SvelteURLSearchParams(page.url.searchParams.toString());
		if (status) {
			params.set('status', status);
		} else {
			params.delete('status');
		}
		params.delete('page');
		value = status;
		// @ts-expect-error TODO: Find correct solution to use resolve with search params
		goto(resolve(`${page.url.pathname}?${params.toString()}`), { replace: true });
	};
</script>

<StyledSelect
	onValueChange={handleStatusChange}
	allowDeselect={false}
	{items}
	placeholder="Filter by status"
	type="single"
	bind:value
	id="status-filter"
	name="status-filter"
	customLabel="Filter by status"
	class="font-bold"
/>
