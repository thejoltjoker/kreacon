<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import type { ItemState } from '#lib/screening/snapshot/itemStatus';
	import PrepareScreen from './PrepareScreen.svelte';

	const { Story } = defineMeta({
		title: 'Routes/Admin/Screening/PrepareScreen',
		component: PrepareScreen,
		parameters: { layout: 'fullscreen' }
	});

	const base = {
		eventName: 'Beacon 2026',
		usage: 120 * 1024 * 1024,
		quota: 40 * 1024 ** 3,
		persisted: true,
		running: false,
		onprepare: () => {},
		onretry: () => {},
		onreprepare: () => {},
		onresume: () => {},
		onstart: () => {}
	};
	const row = (
		key: string,
		kind: 'media' | 'preview' | 'music',
		label: string,
		state: Partial<ItemState> & Pick<ItemState, 'status'>
	) => ({
		key,
		kind,
		label,
		state: { loaded: 0, ...state }
	});
</script>

<Story
	name="Pending"
	args={{
		...base,
		rows: [
			row('a', 'music', 'Synth loop', { status: 'pending' }),
			row('b', 'media', 'Neon Dreams', { status: 'pending' })
		],
		progress: 0,
		isReady: false,
		readyCount: 0,
		failedCount: 0
	}}
/>

<Story
	name="Downloading with a failure"
	args={{
		...base,
		rows: [
			row('a', 'music', 'Synth loop', { status: 'ready' }),
			row('b', 'media', 'Neon Dreams', { status: 'downloading' }),
			row('c', 'preview', 'Pixel Sunset', { status: 'failed', reason: 'decode' })
		],
		progress: 0.5,
		isReady: false,
		readyCount: 1,
		failedCount: 1
	}}
/>

<Story
	name="Ready"
	args={{
		...base,
		rows: [row('a', 'music', 'Synth loop', { status: 'ready' })],
		progress: 1,
		isReady: true,
		readyCount: 1,
		failedCount: 0
	}}
/>

<Story
	name="Out of date"
	args={{
		...base,
		rows: [
			row('a', 'music', 'Synth loop', { status: 'ready' }),
			row('b', 'media', 'Neon Dreams', { status: 'ready' })
		],
		progress: 1,
		isReady: true,
		readyCount: 2,
		failedCount: 0,
		outOfDate: true
	}}
/>

<Story
	name="Resume after a reload"
	args={{
		...base,
		rows: [row('a', 'music', 'Synth loop', { status: 'ready' })],
		progress: 1,
		isReady: true,
		readyCount: 1,
		failedCount: 0,
		resume: { title: 'Neon Dreams' }
	}}
/>
