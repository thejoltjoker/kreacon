<!--
	PROTOTYPE (#272 "What do the Screening cards look like?"), throwaway.
	Three variants of the Category title card, entry card and in-Entry QR margin at 1920×1080,
	switchable via ?variant=A|B|C. ?frame=<fixture>.<card> shows one frame at full size.
-->
<script lang="ts">
	import { page } from '$app/state';
	import PrototypeSwitcher from '#lib/components/PrototypeSwitcher.svelte';
	import { createPublicUrl } from '#lib/utils';
	import QRCode from 'qrcode';
	import { fixtures, type Card, type Fixture } from './fixtures';
	import VariantA from './_components/VariantA.svelte';
	import VariantB from './_components/VariantB.svelte';
	import VariantC from './_components/VariantC.svelte';
	import VariantD from './_components/VariantD.svelte';

	const W = 1920;
	const H = 1080;
	const variants = { A: VariantA, B: VariantB, C: VariantC, D: VariantD };
	const names = { A: '2026 rebuild', B: 'Lower third', C: 'Side rail', D: 'Mix' };
	const cards: { key: Card; label: string }[] = [
		{ key: 'category', label: 'Category title card' },
		{ key: 'entry', label: 'Entry card' },
		{ key: 'inEntry', label: 'During the Entry' }
	];

	let variant = $derived((page.url.searchParams.get('variant') ?? 'A') as keyof typeof variants);
	let Variant = $derived(variants[variant] ?? VariantA);
	let frame = $derived(page.url.searchParams.get('frame'));
	let single = $derived.by(() => {
		if (!frame) return null;
		const [f, c] = frame.split('.');
		const entry = fixtures.find((x) => x.key === f);
		return entry ? { entry, card: (c ?? 'entry') as Card } : null;
	});

	let qrs = $state<Record<string, string>>({});
	$effect(() => {
		for (const f of fixtures) {
			QRCode.toDataURL(createPublicUrl(`/entries/${f.id}`), { width: 400, margin: 1 }).then(
				(url) => (qrs[f.id] = url)
			);
		}
	});

	let viewport = $state(1600);

	function frameHref(entry: Fixture, card: Card) {
		const url = new URL(page.url);
		url.searchParams.set('frame', `${entry.key}.${card}`);
		return url.pathname + url.search;
	}
	function backHref() {
		const url = new URL(page.url);
		url.searchParams.delete('frame');
		return url.pathname + url.search;
	}
</script>

{#snippet scaled(entry: Fixture, card: Card, width: number)}
	<div
		class="relative overflow-hidden bg-black"
		style:width="{width}px"
		style:height="{(width * H) / W}px"
	>
		<div
			class="absolute top-0 left-0 origin-top-left overflow-hidden font-[Figtree] text-white"
			style:width="{W}px"
			style:height="{H}px"
			style:transform="scale({width / W})"
		>
			<Variant {card} {entry} qr={qrs[entry.id] ?? ''} />
		</div>
	</div>
{/snippet}

<div class="fixed inset-0 z-50 overflow-auto bg-neutral-800 pb-24" bind:clientWidth={viewport}>
	{#if single}
		<div class="flex flex-col gap-2 p-4">
			<a class="text-sm text-yellow-300 underline" href={backHref()}>← all frames</a>
			{@render scaled(single.entry, single.card, Math.min(W, viewport - 32))}
		</div>
	{:else}
		<div class="flex flex-col gap-6 p-4">
			<div class="grid grid-cols-[10rem_repeat(3,1fr)] gap-3 text-sm text-neutral-300">
				<div></div>
				{#each cards as c (c.key)}<div class="font-bold">{c.label}</div>{/each}
				{#each fixtures as f (f.key)}
					<div class="pt-2">{f.label}</div>
					{#each cards as c (c.key)}
						<a href={frameHref(f, c.key)} class="block outline-yellow-300 hover:outline-2">
							{@render scaled(f, c.key, Math.floor((viewport - 32 - 160 - 36) / 3))}
						</a>
					{/each}
				{/each}
			</div>
		</div>
	{/if}
</div>

<PrototypeSwitcher variants={['A', 'B', 'C', 'D']} {names} />
