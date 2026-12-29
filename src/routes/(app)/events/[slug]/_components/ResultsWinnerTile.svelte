<script lang="ts">
	import type { ResultEntry } from '#lib/results/presentResults';
	import EntryGridItemBody from '../../../_components/EntryGridItemBody.svelte';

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
		marks={favorite ? { audienceFavorite: {} } : { rankOne: { categoryName: entry.categoryName } }}
	/>
</div>
