<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EventHighlight from './EventHighlight.svelte';

	const { Story } = defineMeta({
		title: 'Routes/App/EventHighlight',
		component: EventHighlight,
		args: { name: 'Spring Jam', href: '/events/spring-jam', status: 'submitting' },
		argTypes: {
			status: { control: 'select', options: ['scheduled', 'submitting', 'voting', 'closed'] }
		}
	});
</script>

<Story name="Submitting" />

<Story name="Voting" args={{ status: 'voting' }} />

<Story name="Scheduled" args={{ status: 'scheduled' }} />

<Story name="Closed" args={{ status: 'closed' }} />

<Story
	name="Long name"
	args={{ name: 'The Grand International Spring Creative Jam of Many Categories' }}
/>
