<script lang="ts">
	import { t } from '#lib/i18n';
	import { cn } from '#lib/utils';
	import { Combobox, type WithoutChildrenOrChild, mergeProps } from 'bits-ui';
	import { ChevronsUpDownIcon, DotIcon } from '@lucide/svelte';
	// TODO Clear combobox button
	type Item = { value: string; label: string };

	type Props = Combobox.RootProps & {
		items: Item[];
		placeholder?: string;
		inputProps?: WithoutChildrenOrChild<Combobox.InputProps>;
		contentProps?: WithoutChildrenOrChild<Combobox.ContentProps>;
	};

	let {
		items,
		value = $bindable(),
		open = $bindable(false),
		placeholder,
		inputProps,
		contentProps,
		disabled = false,
		...restProps
	}: Props = $props();

	const resolvedPlaceholder = $derived(placeholder ?? $t('Select an item'));

	let searchValue = $state('');

	const selectedLabel = $derived(items.find((item) => item.value === value)?.label ?? '');

	const filteredItems = $derived.by(() => {
		if (searchValue === '') return items;
		return items.filter((item) => item.label.toLowerCase().includes(searchValue.toLowerCase()));
	});

	const handleInput = (e: Event & { currentTarget: HTMLInputElement }) => {
		searchValue = e.currentTarget.value;
	};

	function handleOpenChange(newOpen: boolean) {
		if (!newOpen) searchValue = '';
	}

	const mergedRootProps = $derived(
		mergeProps(restProps, { disabled, onOpenChange: handleOpenChange })
	);
	const mergedInputProps = $derived(
		mergeProps(
			{ placeholder: resolvedPlaceholder, defaultValue: selectedLabel || undefined },
			inputProps,
			{
				oninput: handleInput
			}
		)
	);

	const contentClassName = $derived(
		cn(
			'w-(--bits-combobox-anchor-width) rounded-form border border-muted-background bg-muted-background p-xs',
			contentProps?.class
		)
	);
	let active = $derived(value != '' ? true : null);
</script>

<div class="combobox relative">
	<!-- eslint-disable @typescript-eslint/no-explicit-any -->
	<Combobox.Root
		bind:value={value as any}
		bind:open
		{items}
		{...mergedRootProps as Combobox.RootProps}
	>
		<Combobox.Input
			{...mergedInputProps}
			class={cn('input', disabled && 'cursor-not-allowed opacity-60')}
			data-active={active}
		/>
		<Combobox.Trigger
			aria-label={resolvedPlaceholder}
			class={cn('combobox-trigger', disabled && 'pointer-events-none opacity-60')}
		>
			<ChevronsUpDownIcon />
		</Combobox.Trigger>
		<Combobox.Portal>
			<Combobox.Content {...contentProps} class={contentClassName} sideOffset={10}>
				{#each filteredItems as item, i (i + item.value)}
					<Combobox.Item value={item.value} label={item.label} class="combobox-item group">
						{item.label}
						<span class="text-primary hidden items-center justify-center group-data-selected:flex">
							<DotIcon class="h-form w-form" />
						</span>
					</Combobox.Item>
				{:else}
					<span> No results found </span>
				{/each}
			</Combobox.Content>
		</Combobox.Portal>
	</Combobox.Root>
</div>
