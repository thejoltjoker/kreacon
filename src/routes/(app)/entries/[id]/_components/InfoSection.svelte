<script lang="ts">
	import LicenseTooltip from '#lib/components/LicenseTooltip.svelte';

	import { DownloadIcon, TvMinimalPlayIcon, LoaderCircleIcon } from '@lucide/svelte';

	import type { PageData } from '../$types';
	import VoteButton from './VoteButton.svelte';
	import Button from '#lib/components/Button.svelte';
	import { t } from '#lib/i18n';
	import DeleteButton from './DeleteButton.svelte';
	import { downloadEntryCover } from '#lib/helpers/downloadEntryCover';

	let {
		entry,
		user,
		isVoted = $bindable(),
		isOpenForVoting = $bindable(),
		voteCount = null,
		voteTicket = 'allowed',
		onAddTicket
	}: {
		entry: NonNullable<PageData['entry']>;
		user: PageData['user'];
		isVoted: boolean;
		isOpenForVoting: boolean;
		voteCount?: number | null;
		voteTicket?: 'allowed' | 'missing' | 'revoked';
		onAddTicket?: () => void;
	} = $props();

	let isDownloadingCover = $state(false);

	async function handleCoverDownload(e: MouseEvent) {
		e.preventDefault();
		isDownloadingCover = true;

		try {
			await downloadEntryCover(entry.id);
		} catch (error) {
			console.error('Error downloading cover image:', error);
		} finally {
			isDownloadingCover = false;
		}
	}
</script>

{#if entry.description}
	<section id="entry-description" class="gap-xs flex flex-col">
		<p class="text-shade-300">{entry.description}</p>
	</section>
{/if}
<section id="entry-info" class="gap-lg flex items-center justify-between text-gray-500">
	<div id="entry-meta" class="gap-lg flex flex-1 flex-wrap items-center text-lg">
		<p><span class="text-white">{entry.views}</span> {$t('Views')}</p>
		<p><span class="text-white">{entry.reactions.length}</span> {$t('Reactions')}</p>
		{#if voteCount != null}
			<p id="entry-meta-votes">
				<span class="text-white">{voteCount}</span>
				{$t('Votes')}
			</p>
		{/if}
		<p id="entry-meta-license" class="gap-xs inline-flex items-center">
			<span class="text-white">{entry.license.toUpperCase()}</span>
			<LicenseTooltip license={entry.license} />
		</p>
	</div>

	<!-- Actions -->
	<div id="entry-actions" class="gap-sm flex flex-1 justify-end">
		{#if user?.role === 'admin' || user?.role === 'superadmin'}
			<Button
				variant="outline"
				size="icon"
				onclick={handleCoverDownload}
				disabled={isDownloadingCover}
			>
				{#if isDownloadingCover}
					<LoaderCircleIcon class="animate-spin" />
				{:else}
					<TvMinimalPlayIcon />
				{/if}
			</Button>
		{/if}
		<Button
			variant="outline"
			size="icon"
			href={entry.media.url}
			download={entry.media.name ?? undefined}
		>
			<DownloadIcon />
		</Button>
		<!-- TODO share button
    <Button variant="outline" size="icon">
        <ShareIcon />
    </Button> -->
		<!-- <ReactionButton {entryId} bind:isAllowedToReact /> -->
		{#if user?.username === entry.user?.username}
			<DeleteButton {entry} {user} />
		{:else}
			<VoteButton
				isSignedIn={user != null}
				id={entry.id}
				bind:isVoted
				{isOpenForVoting}
				{voteTicket}
				eventName={entry.event.name}
				{onAddTicket}
			/>
		{/if}
	</div>
</section>
