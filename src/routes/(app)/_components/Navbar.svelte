<script lang="ts">
	import { page } from '$app/state';
	import AccountMenu from '#lib/components/AccountMenu.svelte';
	import Button from '#lib/components/Button.svelte';
	import HorizontalMenu from '#lib/components/HorizontalMenu.svelte';
	import HorizontalMenuItem from '#lib/components/HorizontalMenuItem.svelte';
	import Link from '#lib/components/Link.svelte';
	import { t } from '#lib/i18n';
	import { AlignJustifyIcon, HomeIcon, PlusIcon, XIcon } from '@lucide/svelte';
	import { fly } from 'svelte/transition';
	const user = $derived(page.data.user);
	let isMenuOpen = $state(false);
	let isAdminRoute = $derived(page.url.pathname.startsWith('/admin'));
	let { title }: { title?: { text: string; href: string } } = $props();

	let menuItems = $derived(
		isAdminRoute && user != null
			? [
					{ label: $t('Categories'), href: '/admin/categories' },
					{ label: $t('Events'), href: '/admin/events' },
					{ label: $t('Entries'), href: '/admin/entries' },
					{ label: $t('Users'), href: '/admin/users' },
					{ label: $t('Tickets'), href: '/admin/tickets' },
					{ label: $t('Notices'), href: '/admin/notices' }
				]
			: [
					{ label: $t('Home'), href: '/' },
					{ label: $t('Entries'), href: '/entries' },
					{ label: $t('Events'), href: '/events' }
				]
	);
</script>

<nav>
	<!-- <BackButton /> -->
	<div class="hidden flex-1 md:flex">
		<a href={title?.href ?? '/'} class="group">
			<h1>{$t(title?.text ?? 'Kreacon')}</h1>
			<p
				class:hidden={!isAdminRoute}
				class="text-shade-300 group-hover:text-primary text-xs tracking-widest uppercase transition-colors"
			>
				{$t('Kreacon Admin')}
			</p>
		</a>
	</div>
	<!-- TODO Breadcrumbs -->
	<div class="md:hidden">
		<Button
			onclick={() => (isMenuOpen = !isMenuOpen)}
			class="relative z-40"
			variant="outline"
			size="icon"
		>
			{#if isMenuOpen}
				<XIcon />
			{:else}
				<AlignJustifyIcon />
			{/if}
		</Button>
	</div>
	<HorizontalMenu highlightActive={false} class="max-md:hidden">
		{#each menuItems as item (item.href)}
			<HorizontalMenuItem href={item.href}>{$t(item.label)}</HorizontalMenuItem>
		{/each}
	</HorizontalMenu>

	<!-- User menu -->
	<ul class="gap-sm flex flex-1 items-center justify-end">
		{#if user && isAdminRoute}
			<li>
				<div class="hidden md:block">
					<Button variant="outline" href="/">
						{$t('App')}
					</Button>
				</div>
				<div class="md:hidden">
					<Button size="icon" variant="outline" href="/">
						<HomeIcon />
					</Button>
				</div>
			</li>
			<li>
				<AccountMenu />
			</li>
		{:else if user}
			<li>
				<div class="hidden md:block">
					<Button variant="default" href="/entries/create">
						{$t('Submit')}
					</Button>
				</div>
				<div class="md:hidden">
					<Button size="icon" variant="default" href="/entries/create">
						<PlusIcon />
					</Button>
				</div>
			</li>
			<li>
				<AccountMenu />
			</li>
		{:else}
			<li>
				<Button href="/register" variant="outline">{$t('Sign up')}</Button>
			</li>
			<li>
				<Button variant="white" href="/login">{$t('Log in')}</Button>
			</li>
		{/if}
	</ul>
</nav>

<!-- Mobile menu -->
{#if isMenuOpen}
	<div class="bg-bg absolute top-0 left-0 z-10 h-full w-full" transition:fly={{ y: -100 }}>
		<div class="flex h-full items-center justify-center">
			<ul class="gap-lg flex flex-col text-2xl">
				{#each menuItems as item (item.href)}
					<li
						in:fly={{
							delay: 50,
							y: -20
						}}
					>
						<Link href={item.href} onclick={() => (isMenuOpen = false)}>{item.label}</Link>
					</li>
				{/each}
			</ul>
		</div>
	</div>
{/if}

<style lang="postcss">
	@reference "../../../app.css";

	nav {
		@apply gap-sm border-b-divider px-sm py-sm md:px-xl flex items-center justify-between border-b;
	}
</style>
