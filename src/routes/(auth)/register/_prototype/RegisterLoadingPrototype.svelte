<script lang="ts">
	import { page } from '$app/state';
	import Divider from '#lib/components/Divider.svelte';
	import Link from '#lib/components/Link.svelte';
	import PrototypeSwitcher from '#lib/components/PrototypeSwitcher.svelte';
	import { t } from '#lib/i18n';
	import OAuthButtons from '../../_components/OAuthButtons.svelte';
	import type { OAuthProvider } from '#lib/server/auth/oauth/OAuthClient';
	import VariantA from './VariantA.svelte';
	import VariantB from './VariantB.svelte';
	import VariantC from './VariantC.svelte';
	import VariantD from './VariantD.svelte';

	let { providers }: { providers: OAuthProvider[] } = $props();

	const variants = ['A', 'B', 'C', 'D'];
	const labels = {
		A: 'Spinner inside the button',
		B: 'Spinner left of the button',
		C: 'Upload-style status row',
		D: 'Spinner and text below the button'
	};

	const variant = $derived.by(() => {
		const value = page.url.searchParams.get('variant') ?? 'A';
		return variants.includes(value) ? value : 'A';
	});

	let loading = $state(false);

	$effect(() => {
		if (sessionStorage.getItem('register-loading-prototype') === '1') {
			loading = true;
		}
	});

	const start = () => {
		loading = true;
		sessionStorage.setItem('register-loading-prototype', '1');
	};

	const reset = () => {
		loading = false;
		sessionStorage.removeItem('register-loading-prototype');
	};
</script>

<div class="gap-lg flex w-full flex-col pb-24">
	<p class="text-shade-300 text-center text-sm">
		PROTOTYPE — click Register to freeze the loading state. Nothing is submitted.
	</p>
	<h1 class="text-center">Sign up</h1>
	{#if providers.length > 0}
		<OAuthButtons {providers} />
		<Divider>or use your email</Divider>
	{/if}

	{#if variant === 'A'}
		<VariantA {loading} onRegister={start} />
	{:else if variant === 'B'}
		<VariantB {loading} onRegister={start} />
	{:else if variant === 'C'}
		<VariantC {loading} onRegister={start} />
	{:else}
		<VariantD {loading} onRegister={start} />
	{/if}

	<p class="text-center">
		{$t('Already a member?')}
		<Link href="/login">{$t('Log in')}</Link>
	</p>

	<p class="text-shade-400 text-center font-mono text-xs">
		variant={variant} loading={String(loading)}
		{#if loading}
			<button type="button" class="text-primary ml-2 underline" onclick={reset}>Reset</button>
		{/if}
	</p>
</div>

<PrototypeSwitcher {variants} {labels} current={variant} />
