<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import Button from '#lib/components/Button.svelte';
	import { t } from '#lib/i18n';
	import { CopyIcon, PlusIcon, XIcon } from '@lucide/svelte';
	import EntityFilterBar from '../_components/EntityFilterBar.svelte';
	import EntityList from '../_components/EntityList.svelte';
	import NoticeLevelField from '../_components/customFields/NoticeLevelField.svelte';
	import NoticeStatusField from '../_components/customFields/NoticeStatusField.svelte';
	import PublishNoticeDialog from './_components/PublishNoticeDialog.svelte';
	import type { NoticeLevel } from '#lib/types/notice';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let showPublishDialog = $state(false);
	let duplicateFrom: { level: NoticeLevel; message: string } | null = $state(null);

	const openPublishDialog = (from: { level: NoticeLevel; message: string } | null) => {
		duplicateFrom = from;
		showPublishDialog = true;
	};

	const items = $derived(
		data.history.map((notice) => ({
			...notice,
			status: notice.endedAt == null ? 'showing' : 'ended',
			endedAt: notice.endedAt ?? $t('notice_active')
		}))
	);

	const handleClear = async () => {
		await fetch('?/clear', {
			method: 'POST',
			headers: { 'x-sveltekit-action': 'true' },
			body: new FormData()
		});
		await invalidateAll();
	};
</script>

<EntityFilterBar entityName="notices">
	{#snippet buttons()}
		<Button variant="outline" icon={PlusIcon} onclick={() => openPublishDialog(null)}>
			{$t('notice_publish')}
		</Button>
		{#if data.active != null}
			<Button variant="outline" icon={XIcon} onclick={handleClear}>{$t('notice_clear')}</Button>
		{/if}
	{/snippet}
</EntityFilterBar>
<EntityList
	{items}
	fields={[
		{ name: 'message', minScreen: 'all', sortable: false },
		{ name: 'level', minScreen: 'sm', sortable: false, customField: NoticeLevelField },
		{ name: 'status', minScreen: 'all', sortable: false, customField: NoticeStatusField },
		{ name: 'startedAt', minScreen: 'md', sortable: false },
		{ name: 'endedAt', minScreen: 'lg', sortable: false }
	]}
	actions={[
		{
			label: $t('notice_duplicate'),
			icon: CopyIcon,
			onClick: (notice: { level: NoticeLevel; message: string }) =>
				openPublishDialog({ level: notice.level, message: notice.message })
		},
		{
			label: $t('notice_clear'),
			icon: XIcon,
			onClick: handleClear,
			isHidden: (notice: { status: string }) => notice.status !== 'showing'
		}
	]}
/>

{#if showPublishDialog}
	<PublishNoticeDialog bind:isOpen={showPublishDialog} form={data.form} initial={duplicateFrom} />
{/if}
