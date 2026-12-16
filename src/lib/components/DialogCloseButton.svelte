<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { XIcon } from '@lucide/svelte';
</script>

<Dialog.Close
	class="focus-visible:ring-foreground size-form focus-visible:ring-offset-bg absolute top-0 right-0 rounded-md focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-98"
>
	<div class="flex items-center justify-center">
		<XIcon class="text-foreground size-5" />
		<span class="sr-only">Close</span>
	</div>
</Dialog.Close>
