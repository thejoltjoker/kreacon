<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import EventListItem from './EventListItem.svelte';
	import { eventListItemFixture, eventWithStatus } from '#lib/fixtures';

	const { Story } = defineMeta({
		title: 'Routes/Events/EventListItem',
		component: EventListItem,
		parameters: { layout: 'padded' },
		args: { event: eventListItemFixture }
	});
</script>

<Story name="Open for submissions" />

<Story
	name="Open for voting"
	args={{ event: { ...eventListItemFixture, ...eventWithStatus('voting') } }}
/>

<Story
	name="Upcoming"
	args={{ event: { ...eventListItemFixture, ...eventWithStatus('scheduled') } }}
/>

<Story name="Closed" args={{ event: { ...eventListItemFixture, ...eventWithStatus('closed') } }} />

<Story
	name="Long content"
	args={{
		event: {
			...eventListItemFixture,
			name: 'The International Kreacon Festival of Digital Arts, Music and Moving Pictures',
			tagline:
				'A very long tagline that keeps going to check how the list item wraps on narrow screens and wide ones alike.',
			participants: 12840
		}
	}}
/>

<Story
	name="No participants"
	args={{ event: { ...eventListItemFixture, participants: 0, eventCategories: [] } }}
/>
