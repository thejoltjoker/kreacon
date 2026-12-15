<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';

	interface Props {
		username: string;
		avatarUrl: string;
		title: string;
		categoryName: string;
	}

	let { username, avatarUrl, title, categoryName }: Props = $props();
</script>

<a
	href={`/users/${username}`}
	class="h-form gap-sm p-xs pr-md md:-translate-y-sm pointer-events-auto inline-flex w-fit translate-y-0 items-center rounded-full transition-all duration-300 group-hover:bg-black/75 group-hover:backdrop-blur md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
>
	<Avatar src={avatarUrl} size="auto" {username} />
	<p>{username}</p>
</a>
<div
	class="p-sm md:translate-y-sm rounded-md bg-black/75 backdrop-blur transition-all duration-300 group-hover:backdrop-blur md:bg-none md:opacity-0 md:backdrop-blur-none md:group-hover:translate-y-0 md:group-hover:bg-black/75 md:group-hover:opacity-100"
>
	<h2 class="text-lg font-bold">{title}</h2>
	<p class="text-shade-300">{categoryName}</p>
</div>
