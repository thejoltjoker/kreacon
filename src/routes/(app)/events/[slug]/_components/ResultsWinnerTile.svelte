<script lang="ts">
	import type { ResultEntry } from '#lib/results/presentResults';
	import EntryGridItemBody from '../../../_components/EntryGridItemBody.svelte';
	import { StarIcon } from '@lucide/svelte';
	import { t } from '#lib/i18n';

	interface Props {
		entry: ResultEntry;
		favorite?: boolean;
	}

	let { entry, favorite = false }: Props = $props();
</script>

<div class="group grid max-w-full overflow-hidden rounded-md">
	<div class="col-start-1 row-start-1 aspect-square h-full w-full overflow-hidden rounded-md">
		<a href={`/entries/${entry.id}`}>
			<img
				src={entry.previewUrl}
				alt={entry.title}
				class="h-full w-full object-cover object-center"
			/>
		</a>
	</div>
	<EntryGridItemBody
		entry={{
			id: entry.id,
			title: entry.title,
			user: { username: entry.user.username, avatar: { url: entry.user.avatarUrl } },
			category: { name: entry.categoryName }
		}}
	>
		{#snippet badge()}
			{#if favorite}
				<div
					class="right-sm top-sm px-sm py-3xs gap-3xs absolute flex items-center rounded-full bg-black/75 text-sm font-bold backdrop-blur"
				>
					<StarIcon class="size-4 fill-current" aria-hidden="true" />
					<span class="sr-only">{$t('Audience Favorite')}</span>
				</div>
			{/if}
		{/snippet}
	</EntryGridItemBody>
</div>
