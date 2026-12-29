<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import { CalendarDate } from '@internationalized/date';
	import { CalendarIcon } from '@lucide/svelte';
	import DumbDate from './DumbDate.svelte';

	const { Story } = defineMeta({
		title: 'Components/Form/DumbDate',
		component: DumbDate,
		args: { name: 'startsAt', labelText: 'Starts at' }
	});
</script>

<Story name="Empty" />

<Story name="Filled" args={{ value: new CalendarDate(2025, 3, 14) }} />

<Story name="With icon" args={{ icon: CalendarIcon }} />

<Story name="Disabled" args={{ value: new CalendarDate(2025, 3, 14), disabled: true }} />
