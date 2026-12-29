<script lang="ts">
	import type { PrepareController } from '../prepareController.svelte';
	import PrepareScreen from './PrepareScreen.svelte';

	let {
		eventName,
		controller,
		onstart
	}: { eventName: string; controller: PrepareController; onstart: () => void } = $props();

	const summary = $derived(controller.summary);
</script>

<PrepareScreen
	{eventName}
	rows={controller.items}
	progress={summary.progress}
	isReady={summary.isReady}
	readyCount={summary.ready}
	failedCount={summary.failed}
	running={controller.running}
	storageError={controller.storageError}
	usage={controller.estimate.usage}
	quota={controller.estimate.quota}
	persisted={controller.estimate.persisted}
	onprepare={() => controller.run()}
	onretry={() => controller.run(true)}
	{onstart}
/>
