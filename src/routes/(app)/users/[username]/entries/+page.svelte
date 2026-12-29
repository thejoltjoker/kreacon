<script lang="ts">
	import Pagination from '../../../_components/Pagination.svelte';
	import EntryGrid from '../../../_components/EntryGrid.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let showTicketRevoked = $derived(data.user?.username === data.profileUser.username);
</script>

<EntryGrid entries={data.entries} {showTicketRevoked} marks={data.marks} />
<Pagination count={data.count} perPage={data.perPage} />
