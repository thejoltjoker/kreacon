<script lang="ts" generics="T extends Record<string, unknown>">
	import { Label } from 'bits-ui';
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
		<span class="relative inline-flex size-4 shrink-0">
			<input
				type="checkbox"
				name={field}
				id={field}
				class="peer border-shade-600 bg-bg checked:border-primary checked:bg-primary rounded-2xs size-4 cursor-pointer appearance-none border focus:border-violet-500 focus:ring-violet-500 focus:outline-none"
				checked={$value === true}
				onchange={(e) => value.set(e.currentTarget.checked as typeof $value)}
			/>
			<Check
				class="pointer-events-none absolute inset-0 size-4 text-white opacity-0 peer-checked:opacity-100"
				strokeWidth={3}
				aria-hidden="true"
			/>
		</span>
		{label}
	</Label.Root>
	{#if description}
		<p class="text-muted-foreground text-sm">{description}</p>
	{/if}
</div>
