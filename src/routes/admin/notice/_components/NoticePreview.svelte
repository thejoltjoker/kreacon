<script lang="ts">
	import NoticeCard from '#lib/components/NoticeCard.svelte';
	import { t } from '#lib/i18n';
	import type { publishNoticeSchema } from '#lib/schemas/notice';
	import { getContext } from 'svelte';
	import type { Infer, SuperForm } from 'sveltekit-superforms';

	const { form } = getContext<SuperForm<Infer<typeof publishNoticeSchema>>>('superform');
</script>

<div class="gap-xs flex flex-col">
	<p class="font-bold">{$t('notice_preview')}</p>
	<NoticeCard
		level={$form.level}
		message={$form.message.trim() || $t('notice_preview_placeholder')}
	/>
</div>
