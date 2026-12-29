<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n';
	import {
		ChartNoAxesColumnIcon,
		CopyPlusIcon,
		EyeIcon,
		EyeOffIcon,
		PencilIcon,
		PresentationIcon,
		TicketIcon
	} from '@lucide/svelte';
	import { invalidateAll } from '$app/navigation';
	import { canPublishResults } from '#lib/results/resultsPublication';
	import EntityFilterBar from '../_components/EntityFilterBar.svelte';
	import EntityList from '../_components/EntityList.svelte';
	import type { PageData } from './$types';
	// TODO Allow admin to archive event
	let { data }: { data: PageData } = $props();

	const handleEdit = (id: string) => {
		goto(resolve('/admin/events/(crud)/[id]/edit', { id }));
	};

	const postResultsAction = async (action: 'publishResults' | 'unpublishResults', id: number) => {
		const body = new FormData();
		body.set('eventId', String(id));
		await fetch(`/admin/events?/${action}`, {
			method: 'POST',
			body,
			headers: { 'x-sveltekit-action': 'true' }
		});
		await invalidateAll();
	};
</script>

<EntityFilterBar entityName="events" />
<EntityList
	items={data.events.flatMap((event) => ({
		...event
	}))}
	fields={[
		{ name: 'name', minScreen: 'all', sortable: true },
		{ name: 'slug', minScreen: 'xl', sortable: false },
		{ name: 'submissionsOpenAt', minScreen: 'sm', sortable: false },
		{ name: 'submissionsCloseAt', minScreen: 'lg', sortable: false },
		{ name: 'votingOpenAt', minScreen: 'sm', sortable: false },
		{ name: 'votingCloseAt', minScreen: 'lg', sortable: false }
	]}
	actions={[
		{
			label: 'Edit',
			icon: PencilIcon,
			onClick: (item) => handleEdit(item.id)
		},
		{
			label: 'Duplicate',
			icon: CopyPlusIcon,
			href: (item) =>
				`${resolve('/admin/events/(crud)/create')}?from=${encodeURIComponent(item.id)}`
		},
		{
			label: $t('Publish results'),
			icon: EyeIcon,
			isHidden: (item) =>
				item.resultsPublishedAt != null ||
				!canPublishResults({ votingCloseAt: new Date(item.votingCloseAt) }, new Date()),
			onClick: (item) => postResultsAction('publishResults', item.id)
		},
		{
			label: $t('Unpublish results'),
			icon: EyeOffIcon,
			isHidden: (item) => item.resultsPublishedAt == null,
			onClick: (item) => postResultsAction('unpublishResults', item.id)
		},
		{
			label: $t('Results preview'),
			icon: ChartNoAxesColumnIcon,
			href: (item) => resolve('/admin/events/[id]/results', { id: String(item.id) })
		},
		{
			label: $t('Screening'),
			icon: PresentationIcon,
			href: (item) => resolve('/admin/events/[id]/screening', { id: String(item.id) })
		},
		{
			label: $t('Show tickets'),
			icon: TicketIcon,
			href: (item) => `${resolve('/admin/tickets')}?event=${encodeURIComponent(item.id)}`
		}
	]}
/>
