<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { Tabs } from 'bits-ui';
	import Tab from './Tab.svelte';

	const { Story } = defineMeta({ title: 'Components/Tab', component: Tab });
</script>

<Story name="Default" asChild>
	<Tabs.Root value="entries">
		<Tabs.List class="gap-sm flex">
			<Tab value="entries" label="Entries" />
			<Tab value="tickets" label="Tickets" />
		</Tabs.List>
	</Tabs.Root>
</Story>
