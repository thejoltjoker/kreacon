<script lang="ts" generics="T extends Record<string, unknown>">
	import { Checkbox, Label } from 'bits-ui';
	import { Check } from '@lucide/svelte';
	import { getContext } from 'svelte';
	import { formFieldProxy, type FormPathLeaves, type SuperForm } from 'sveltekit-superforms';

	interface CheckboxFieldProps {
		label: string;
		field: FormPathLeaves<T>;
		description?: string;
		superform?: SuperForm<T>;
	}

	let { superform, field, label, description }: CheckboxFieldProps = $props();

	if (superform == null) {
		superform = getContext<SuperForm<T>>('superform');
		if (superform == null) {
			throw new Error('Failed to load form context');
		}
	}
	const { value } = formFieldProxy(superform, field);
</script>

<div class="gap-2xs flex flex-col">
	<Label.Root for={field} class="gap-xs flex items-center font-bold">
		<Checkbox.Root
			id={field}
			name={field}
			checked={$value === true}
			onCheckedChange={(checked) => value.set(checked as typeof $value)}
			class="border-shade-600 bg-bg data-[state=checked]:border-primary data-[state=checked]:bg-primary rounded-2xs flex size-4 shrink-0 cursor-pointer items-center justify-center border focus:border-violet-500 focus:ring-violet-500 focus:outline-none"
		>
			{#snippet children({ checked })}
				{#if checked}
					<Check class="size-3 text-white" strokeWidth={3} aria-hidden="true" />
				{/if}
			{/snippet}
		</Checkbox.Root>
		{label}
	</Label.Root>
	{#if description}
		<p class="text-muted-foreground text-sm">{description}</p>
	{/if}
</div>
