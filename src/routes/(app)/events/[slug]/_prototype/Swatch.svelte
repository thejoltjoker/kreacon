<script lang="ts">
	// PROTOTYPE: stand-in for the Preview image.
	let { hue, class: className = '' }: { hue: number; class?: string } = $props();
</script>

<div
	class="rounded-md {className}"
	style="background: linear-gradient(135deg, hsl({hue} 70% 45%), hsl({(hue + 60) % 360} 70% 25%));"
></div>
