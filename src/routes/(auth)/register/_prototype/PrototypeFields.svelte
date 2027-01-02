<script lang="ts">
	import StyledInput from '#lib/components/Form/StyledInput.svelte';
	import { Label } from 'bits-ui';

	let {
		disabled = false,
		username = $bindable(''),
		email = $bindable(''),
		password = $bindable('')
	}: {
		disabled?: boolean;
		username?: string;
		email?: string;
		password?: string;
	} = $props();
</script>

<div class="gap-xs flex flex-col">
	<Label.Root for="prototype-username" class="font-bold">Username</Label.Root>
	<StyledInput id="prototype-username" name="username" bind:value={username} {disabled} />
</div>
<div class="gap-xs flex flex-col">
	<Label.Root for="prototype-email" class="font-bold">Email</Label.Root>
	<StyledInput id="prototype-email" name="email" bind:value={email} {disabled} />
</div>
<div class="gap-xs flex flex-col">
	<Label.Root for="prototype-password" class="font-bold">Password</Label.Root>
	<StyledInput
		id="prototype-password"
		name="password"
		type="password"
		bind:value={password}
		{disabled}
	/>
</div>
