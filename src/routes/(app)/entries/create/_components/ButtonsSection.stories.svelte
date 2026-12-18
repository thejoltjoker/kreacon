<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import ButtonsSection from './ButtonsSection.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Entries/Create/ButtonsSection',
		component: ButtonsSection,
		args: {
			currentTab: '1',
			tabsCount: 3,
			step1Valid: true,
			step2Valid: false,
			step3Valid: false
		},
		argTypes: { currentTab: { control: 'select', options: ['1', '2', '3'] } }
	});
</script>

<Story name="First step" />

<Story name="First step, invalid" args={{ step1Valid: false }} />

<Story name="Middle step" args={{ currentTab: '2', step2Valid: true }} />

<Story name="Middle step, invalid" args={{ currentTab: '2', step2Valid: false }} />

<Story
	name="Final step, ready to submit"
	args={{ currentTab: '3', step1Valid: true, step2Valid: true, step3Valid: true }}
/>

<Story name="Final step, incomplete" args={{ currentTab: '3', step3Valid: false }} />
