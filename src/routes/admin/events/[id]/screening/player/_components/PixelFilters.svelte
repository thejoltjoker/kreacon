<script lang="ts">
	const PIXELS = [8, 20, 40];
</script>

<svg class="absolute h-0 w-0" aria-hidden="true">
	<defs>
		{#each PIXELS as n (n)}
			<filter
				id="mo-px{n}"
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
				<feMorphology operator="dilate" radius={n / 2 - 2} />
			</filter>
		{/each}
		<filter id="mo-post" color-interpolation-filters="sRGB">
			<feComponentTransfer>
				<feFuncR type="discrete" tableValues="0 0.33 0.66 1" />
				<feFuncG type="discrete" tableValues="0 0.33 0.66 1" />
				<feFuncB type="discrete" tableValues="0 0.33 0.66 1" />
			</feComponentTransfer>
		</filter>
	</defs>
</svg>
