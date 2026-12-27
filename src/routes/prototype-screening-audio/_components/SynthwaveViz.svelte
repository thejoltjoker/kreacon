<script lang="ts">
	import { onMount } from 'svelte';
	import { player } from '../audio.svelte';

	let { class: klass = '' }: { class?: string } = $props();

	const W = 384;
	const H = 197;
	const HORIZON = Math.round(H * 0.6);
	const SUN_R = 44;
	const COUNT = 20;
	const BANDS = Array.from({ length: COUNT }, (_, i) => [
		Math.round(2 * 180 ** (i / COUNT)),
		Math.max(Math.round(2 * 180 ** (i / COUNT)) + 1, Math.round(2 * 180 ** ((i + 1) / COUNT)))
	]);
	const BASE = BANDS.map((_, i) => 4 + ((i * 7) % 5) * 1.6);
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

	const stars = Array.from({ length: 22 }, (_, i) => ({
		x: (i * 97 + 13) % W,
		y: (i * 53 + 7) % Math.round(HORIZON * 0.55),
		a: 0.2 + ((i * 37) % 5) / 10,
		speed: 0.0008 + Math.random() * 0.003,
		phase: Math.random() * Math.PI * 2
	}));

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		const heights = BASE.map((b) => b);
		let bass = 0;
		let phase = 0;
		let last = performance.now();
		let raf = 0;

		const bandLevel = ([lo, hi]: number[]) => {
			let sum = 0;
			for (let i = lo; i < hi; i++) sum += player.bins[i];
			return sum / (hi - lo) / 255;
		};

		const update = (dt: number) => {
			player.sample();
			BANDS.forEach((band, i) => {
				const target = BASE[i] + bandLevel(band) ** 1.4 * 24 * (0.5 + (1.3 * i) / (COUNT - 1));
				heights[i] += (target - heights[i]) * (0.12 + (0.28 * i) / (COUNT - 1));
			});
			bass += (bandLevel(BANDS[0]) - bass) * 0.05;
			phase = (phase + dt * 0.0005 * (1 + bass)) % 1;
		};

		const drawSky = () => {
			let y = 0;
			SKY.forEach((color, i) => {
				const h = Math.round((HORIZON * (i + 1) ** 1.6) / SKY.length ** 1.6) - y;
				ctx.fillStyle = color;
				ctx.fillRect(0, y, W, h);
				y += h;
			});
			ctx.fillStyle = '#ffffff';
			for (const s of stars) {
				const flicker = Math.random() < 0.004 ? 0 : 1;
				ctx.globalAlpha = s.a * (0.55 + 0.45 * Math.sin(last * s.speed + s.phase)) * flicker;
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
				const y = cy - 8 + i * 6;
				ctx.fillRect(cx - SUN_R, y, SUN_R * 2, 1 + Math.floor(i / 2));
			}
			ctx.restore();
		};

		const ridge = (x: number) => {
			const t = (1 - Math.abs(x - W / 2) / (W / 2)) * (heights.length - 1);
			const i = Math.floor(t);
			const f = (1 - Math.cos((t - i) * Math.PI)) / 2;
			const a = heights[i];
			const b = heights[Math.min(i + 1, heights.length - 1)];
			return HORIZON - (a + (b - a) * f);
		};

		const drawMountains = () => {
			const ys = Array.from({ length: W / 2 + 1 }, (_, i) => Math.round(ridge(i * 2)));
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
				const z = (i + phase) / 7;
				const y = Math.round(HORIZON + (H - HORIZON) * z ** 2.4) + 0.5;
				ctx.globalAlpha = 0.15 + z * 0.5;
				ctx.beginPath();
				ctx.moveTo(0, y);
				ctx.lineTo(W, y);
				ctx.stroke();
			}
			ctx.globalAlpha = 1;
		};

		const drawHorizon = () => {
			const cx = W / 2;
			const swell = 1 + bass * 0.35;
			for (let k = 0; k < 6; k++) {
				const half = Math.round((W / 2) * (1 - k * 0.16) * (k ? swell : 1));
				ctx.fillStyle = k < 3 ? 'rgb(239,53,118)' : 'rgb(251,210,140)';
				ctx.globalAlpha = Math.min(1, 0.35 + k * 0.13);
				ctx.fillRect(cx - half, HORIZON, half * 2, 1);
			}
			ctx.fillStyle = 'rgb(247,111,162)';
			for (let r = 1; r <= 4; r++) {
				const half = Math.round(((W * 0.34) / r) * swell);
				ctx.globalAlpha = 0.5 - r * 0.1;
				ctx.fillRect(cx - half, HORIZON - r, half * 2, 1);
				ctx.fillRect(cx - half, HORIZON + r, half * 2, 1);
			}
			ctx.globalAlpha = 1;
		};

		const frame = (now: number) => {
			update(now - last);
			last = now;
			drawSky();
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
