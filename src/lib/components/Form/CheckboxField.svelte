<script lang="ts" module>
	type T = Record<string, unknown>;
</script>

<script lang="ts" generics="T extends Record<string, unknown>">
	import { Label } from 'bits-ui';
	import { getContext } from 'svelte';
	import { formFieldProxy, type FormPathLeaves, type SuperForm } from 'sveltekit-superforms';

	interface CheckboxFieldProps {
		label: string;
		field: FormPathLeaves<T>;
		description?: string;
		/**
		 * Optional SuperForm instance. If not provided, will attempt to get from GenericForm context
		 * @default undefined
		 */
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
		<input
			type="checkbox"
			name={field}
			id={field}
			class="size-4"
			checked={$value === true}
			onchange={(e) => value.set(e.currentTarget.checked as typeof $value)}
		/>
		{label}
	</Label.Root>
	{#if description}
		<p class="text-muted-foreground text-sm">{description}</p>
	{/if}
</div>
