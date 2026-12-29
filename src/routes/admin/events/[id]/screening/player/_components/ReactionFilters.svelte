<script lang="ts">
	const PIXELS = [4, 6];
</script>

<svg class="absolute h-0 w-0" aria-hidden="true">
	<defs>
		{#each PIXELS as n (n)}
			<filter
				id="rx-px{n}"
				x="0"
				y="0"
				width="100%"
				height="100%"
				color-interpolation-filters="sRGB"
			>
				<feFlood x={n / 2 - 2} y={n / 2 - 2} width="4" height="4" />
				<feComposite width={n} height={n} />
				<feTile result="grid" />
				<feComposite in="SourceGraphic" in2="grid" operator="in" />
				<feMorphology operator="dilate" radius={Math.max(0, n / 2 - 2)} />
			</filter>
		{/each}
	</defs>
</svg>
