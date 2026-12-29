<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';

	import { motionAt } from '#lib/screening/motion';
	import CardStage from './CardStage.svelte';
	import TitleCard from './TitleCard.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/TitleCard',
		component: TitleCard,
		parameters: { layout: 'fullscreen' }
	});

	const motion = motionAt(2500, 5000);
	const leaving = motionAt(4800, 5000);
</script>

<Story name="Default (motion off)">
	<CardStage><TitleCard eventName="Beacon 2026" /></CardStage>
</Story>

<Story name="Motion">
	<CardStage><TitleCard eventName="Beacon 2026" {motion} /></CardStage>
</Story>

<Story name="Motion, leaving">
	<CardStage><TitleCard eventName="Beacon 2026" motion={leaving} /></CardStage>
</Story>
