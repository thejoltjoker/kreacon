<!-- PROTOTYPE (#292): an Entry shown earlier: thumb, title, the viewer's Reaction, Vote. -->
<script lang="ts">
	import { sim, type Entry } from '../sim.svelte';
	import Thumb from './Thumb.svelte';
	import VoteToggle from './VoteToggle.svelte';
	let { entry }: { entry: Entry } = $props();
</script>

<li class="gap-sm flex items-center py-2">
	<a href="/entries/{entry.id}" class="gap-sm flex min-w-0 grow items-center">
		<Thumb {entry} class="size-14 shrink-0 rounded-xs" />
		<div class="min-w-0">
			<p class="truncate font-bold">{entry.title}</p>
			<p class="text-shade-300 truncate text-sm">{entry.author}, {entry.category}</p>
		</div>
	</a>
	{#if sim.reactions[entry.id]}<span class="text-xl">{sim.reactions[entry.id]}</span>{/if}
	{#if sim.auth === 'checked-in'}<VoteToggle entryId={entry.id} size="sm" />{/if}
</li>
