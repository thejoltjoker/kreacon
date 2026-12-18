<script lang="ts">
	import type { PageData } from './$types';
	import Header from './_components/Header.svelte';
	import AboutSection from './_components/AboutSection.svelte';
	import RulesSection from './_components/RulesSection.svelte';
	import CategoriesSection from './_components/CategoriesSection.svelte';
	import TimesSection from './_components/TimesSection.svelte';
	// PROTOTYPE: remove with ./_prototype
	import { page } from '$app/state';
	import Switcher from './_prototype/Switcher.svelte';
	import VariantA from './_prototype/VariantA.svelte';
	import VariantB from './_prototype/VariantB.svelte';
	import VariantC from './_prototype/VariantC.svelte';
	const variant = $derived(page.url.searchParams.get('variant'));

	let { data }: { data: PageData } = $props();

	const categories = data.categories;
</script>

<div
	class="gap-xl px-sm py-xl flex w-full max-w-(--breakpoint-lg) flex-col items-center justify-center"
>
	<Header event={data.event} />
	<main class="gap-xl py-xl flex w-full flex-col items-center justify-center">
		<AboutSection event={data.event} />
		<TimesSection event={data.event} />
		{#if variant === 'A'}<VariantA />{:else if variant === 'B'}<VariantB
			/>{:else if variant === 'C'}<VariantC />{/if}
		<RulesSection event={data.event} />
		<CategoriesSection {categories} />
	</main>
</div>

{#if variant}
	<Switcher
		variants={[
			{ key: 'A', name: 'Podium' },
			{ key: 'B', name: 'Tabs' },
			{ key: 'C', name: 'Winners wall v9' }
		]}
	/>
{/if}
