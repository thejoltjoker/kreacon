<!-- PROTOTYPE (#292): what stands in for Vote when the viewer can't vote yet. -->
<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import { sim } from '../sim.svelte';
	let { compact = false }: { compact?: boolean } = $props();
</script>

{#if sim.auth === 'signed-out'}
	<div class="gap-xs flex flex-col {compact ? '' : 'p-md bg-muted-background rounded-md'}">
		{#if !compact}
			<p class="font-bold">Sign in to vote and react</p>
			<p class="text-shade-300 text-sm">
				You'll come straight back here. On the venue network you get a Ticket automatically.
			</p>
		{/if}
		<div class="gap-xs grid grid-cols-2">
			<Button onclick={() => sim.signIn()}>Sign in</Button>
			<Button variant="outline" onclick={() => sim.signIn()}>Create account</Button>
		</div>
	</div>
{:else if sim.auth === 'unverified'}
	<div class="p-md bg-muted-background gap-xs flex flex-col rounded-md">
		<p class="font-bold">Verify your email to vote and react</p>
		<p class="text-shade-300 text-sm">
			We sent a link to your inbox. Open it, then come back here.
		</p>
		<Button
			variant="outline"
			onclick={() => ((sim.auth = 'checked-in'), (sim.checkInDialog = true))}
		>
			I've verified it
		</Button>
	</div>
{:else if sim.auth === 'no-ticket'}
	<div class="p-md bg-muted-background gap-2xs flex flex-col rounded-md">
		<p class="font-bold">Join the venue Wi-Fi to vote</p>
		<p class="text-shade-300 text-sm">
			Voting needs a Ticket. Connect to the Beacon network and reload, or add a Ticket. You can
			still react.
		</p>
		<!-- Real page: opens the profile's existing "Add ticket" dialog, then comes back here. -->
		<Button variant="outline" class="mt-xs" onclick={() => (sim.auth = 'checked-in')}>
			Add ticket
		</Button>
	</div>
{:else if !sim.votingOpen}
	<p class="text-shade-300 text-sm">Voting is closed.</p>
{/if}
