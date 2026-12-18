<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import StatusIcon from './StatusIcon.svelte';
	import { entryStatus } from '#lib/types/entryStatus';

	const { Story } = defineMeta({
		title: 'Routes/Entries/StatusIcon',
		component: StatusIcon,
		args: { status: 'draft' },
		argTypes: { status: { control: 'select', options: entryStatus } }
	});
</script>

<Story name="Draft" args={{ status: 'draft' }} />

<Story name="Pending" args={{ status: 'pending' }} />

<Story name="Published" args={{ status: 'published' }} />

<Story name="Rejected" args={{ status: 'rejected' }} />
