<script lang="ts">
	import { onMount } from 'svelte';
	import { player } from '../audio.svelte';

	let {
		cols = 64,
		rows = 32,
		mirror = false,
		class: klass = ''
	}: { cols?: number; rows?: number; mirror?: boolean; class?: string } = $props();

	const CELL = 4;
	const GAP = 1;
	let canvas: HTMLCanvasElement;

	const css = (name: string) =>
		getComputedStyle(document.documentElement).getPropertyValue(name).trim();

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		const ramp = [
			css('--color-squid-600'),
			css('--color-squid-400'),
			css('--color-bubblegum-500'),
			css('--color-bubblegum-400'),
			css('--color-sun-300')
		];
		const peakColor = css('--color-mint-400');
		const off = css('--color-shade-800');
		const peaks = new Float32Array(cols);
		const minF = 2;
		const maxF = 700;
		let raf = 0;

		const half = mirror ? rows / 2 : rows;
		const edge = (c: number) => Math.floor(minF * Math.pow(maxF / minF, c / cols));

		const levelOf = (c: number) => {
			const lo = edge(c);
			const hi = Math.max(lo + 1, edge(c + 1));
			const v = Math.max(...player.bins.subarray(lo, hi));
			return Math.round((v / 255) * half);
		};

		const cellStyle = (r: number, level: number, peak: number): [string, number] => {
			if (r < level)
				return [ramp[Math.min(ramp.length - 1, Math.floor((r / half) * ramp.length))], 1];
			if (r === peak) return [peakColor, 1];
			return [off, 0.35];
		};

		const drawColumn = (c: number) => {
			const level = levelOf(c);
			peaks[c] = Math.max(peaks[c] - 0.25, level);
			for (let r = 0; r < half; r++) {
				[ctx.fillStyle, ctx.globalAlpha] = cellStyle(r, level, Math.floor(peaks[c]));
				const ys = mirror ? [half - 1 - r, half + r] : [rows - 1 - r];
				for (const y of ys) ctx.fillRect(c * CELL, y * CELL, CELL - GAP, CELL - GAP);
			}
		};

		const draw = () => {
			player.sample();
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			for (let c = 0; c < cols; c++) drawColumn(c);
			raf = requestAnimationFrame(draw);
		};
		draw();
		return () => cancelAnimationFrame(raf);
	});
</script>

<canvas
	bind:this={canvas}
	width={cols * CELL}
	height={rows * CELL}
	class="block {klass}"
	style:image-rendering="pixelated"
></canvas>
