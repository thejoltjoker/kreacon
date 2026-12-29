<script lang="ts">
	import { onMount } from 'svelte';
	import {
		HORIZON,
		SCENE_H as H,
		SCENE_W as W,
		STARS,
		advanceScene,
		createScene,
		ridgeHeightAt,
		starAlpha
	} from '#lib/screening/synthwaveScene';

	let {
		class: klass = '',
		getBins,
		getClockMs
	}: {
		class?: string;
		/** Latest analyser frequency bins; sampled each frame. */
		getBins: () => Uint8Array;
		/** The player clock in ms. The scene only moves when it does. */
		getClockMs: () => number;
	} = $props();

	const SUN_R = 44;
	const SKY = [
		'#07060f',
		'#0d0a1f',
		'#160d33',
		'#29076e',
		'#4711a1',
		'#861532',
		'#c21443',
		'#ef3576'
	];
	const FLOOR = ['#6e0f3a', '#520519', '#3a0730', '#260a2e', '#160d24', '#0d0a1a', '#07060f'];
	const SUN = ['#fde9c8', '#fbd28c', '#f9b450', '#f8a33b', '#f76fa2', '#ef3576'];

	let canvas: HTMLCanvasElement;

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		const scene = createScene();
		let raf = 0;

		const drawSky = (clock: number) => {
			let y = 0;
			SKY.forEach((color, i) => {
				const h = Math.round((HORIZON * (i + 1) ** 1.6) / SKY.length ** 1.6) - y;
				ctx.fillStyle = color;
				ctx.fillRect(0, y, W, h);
				y += h;
			});
			ctx.fillStyle = '#ffffff';
			for (const s of STARS) {
				ctx.globalAlpha = starAlpha(s, clock);
				ctx.fillRect(s.x, s.y, 1, 1);
			}
			ctx.globalAlpha = 1;
		};

		const drawSun = () => {
			const cx = W / 2;
			const cy = HORIZON - 20;
			ctx.fillStyle = 'rgb(247,111,162)';
			ctx.globalAlpha = 0.12;
			for (let k = 4; k >= 0; k--) {
				ctx.beginPath();
				ctx.arc(cx, cy, Math.round(SUN_R * (1.15 + k * 0.28)), 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.globalAlpha = 1;
			ctx.save();
			ctx.beginPath();
			ctx.arc(cx, cy, SUN_R, 0, Math.PI * 2);
			ctx.clip();
			const bandH = (SUN_R * 2) / SUN.length;
			SUN.forEach((color, i) => {
				ctx.fillStyle = color;
				ctx.fillRect(cx - SUN_R, cy - SUN_R + i * bandH, SUN_R * 2, Math.ceil(bandH));
			});
			ctx.fillStyle = SKY[SKY.length - 2];
			for (let i = 0; i < 5; i++) {
				ctx.fillRect(cx - SUN_R, cy - 8 + i * 6, SUN_R * 2, 1 + Math.floor(i / 2));
			}
			ctx.restore();
		};

		const drawMountains = () => {
			const ys = Array.from({ length: W / 2 + 1 }, (_, i) =>
				Math.round(HORIZON - ridgeHeightAt(scene, i * 2))
			);
			ctx.beginPath();
			ctx.moveTo(0, HORIZON);
			ys.forEach((y, i) => ctx.lineTo(i * 2, y));
			ctx.lineTo(W, HORIZON);
			ctx.fillStyle = '#0d0a1f';
			ctx.fill();
			ctx.beginPath();
			ys.forEach((y, i) => ctx.lineTo(i * 2, y + 0.5));
			ctx.strokeStyle = 'rgba(247,111,162,0.7)';
			ctx.lineWidth = 1;
			ctx.stroke();
		};

		const drawGround = () => {
			let y = HORIZON;
			FLOOR.forEach((color, i) => {
				const h = Math.round(HORIZON + ((H - HORIZON) * (i + 1) ** 1.8) / FLOOR.length ** 1.8) - y;
				ctx.fillStyle = color;
				ctx.fillRect(0, y, W, h);
				y += h;
			});
			const vx = W / 2;
			ctx.strokeStyle = 'rgba(159,128,255,0.45)';
			ctx.beginPath();
			for (let k = -6; k <= 6; k++) {
				ctx.moveTo(vx + k * 6, HORIZON);
				ctx.lineTo(vx + k * (W / 5), H);
			}
			ctx.stroke();
			for (let i = 0; i < 7; i++) {
				const z = (i + scene.phase) / 7;
				const gy = Math.round(HORIZON + (H - HORIZON) * z ** 2.4) + 0.5;
				ctx.globalAlpha = 0.15 + z * 0.5;
				ctx.beginPath();
				ctx.moveTo(0, gy);
				ctx.lineTo(W, gy);
				ctx.stroke();
			}
			ctx.globalAlpha = 1;
		};

		const drawHorizon = () => {
			const cx = W / 2;
			for (let k = 0; k < 6; k++) {
				const half = Math.round((W / 2) * (1 - k * 0.16));
				ctx.fillStyle = k < 3 ? 'rgb(239,53,118)' : 'rgb(251,210,140)';
				ctx.globalAlpha = Math.min(1, 0.35 + k * 0.13);
				ctx.fillRect(cx - half, HORIZON, half * 2, 1);
			}
			ctx.fillStyle = 'rgb(247,111,162)';
			for (let r = 1; r <= 4; r++) {
				const half = Math.round((W * 0.34) / r);
				ctx.globalAlpha = 0.5 - r * 0.1;
				ctx.fillRect(cx - half, HORIZON - r, half * 2, 1);
				ctx.fillRect(cx - half, HORIZON + r, half * 2, 1);
			}
			ctx.globalAlpha = 1;
		};

		const frame = () => {
			const clock = getClockMs();
			advanceScene(scene, getBins(), clock);
			drawSky(clock);
			drawSun();
			drawMountains();
			drawGround();
			drawHorizon();
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => cancelAnimationFrame(raf);
	});
</script>

<canvas
	bind:this={canvas}
	width={W}
	height={H}
	class="block {klass}"
	style:image-rendering="pixelated"
></canvas>
