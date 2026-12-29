<script lang="ts">
	let {
		url,
		title,
		contain = false,
		class: cls = ''
	}: { url: string; title: string; contain?: boolean; class?: string } = $props();
</script>

<div class="relative overflow-hidden bg-black {cls}">
	{#if contain}
		<img
			src={url}
			alt=""
			class="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
		/>
	{/if}
	<img
		src={url}
		alt={title}
		class="relative h-full w-full {contain ? 'object-contain' : 'object-cover'}"
	/>
</div>
