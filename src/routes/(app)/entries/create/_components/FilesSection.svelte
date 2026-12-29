<script lang="ts">
	import MediaRow from './MediaRow.svelte';
	import FileField from '#lib/components/Form/FileField.svelte';
	import Divider from '#lib/components/Divider.svelte';
	import { createEntrySchema, type CreateEntrySchema } from '#lib/schemas/entry';
	import { getContext } from 'svelte';
	import type { SuperForm } from 'sveltekit-superforms';
	import SubmittingTo from './SubmittingTo.svelte';
	import { page } from '$app/state';
	import { t } from '#lib/i18n';
	import { isPreviewRequired } from '#lib/entries/preview';
	import { PUBLIC_MAX_UPLOAD_SIZE } from '$app/env/public';
	import { RECORDING_NUDGE, categoryAcceptsRecording } from '#lib/entries/recording';
	import { checkRecordingFile } from '#lib/entries/recordingDimensions';
	import { fileTypeFromBlob } from 'file-type';
	import type { PageData } from '../$types';
	let { form } = getContext<SuperForm<CreateEntrySchema>>('superform');
	let { isValid = $bindable() }: { isValid: boolean } = $props();
	let events = $derived((page.data as PageData).events);
	let category = $derived(
		events
			?.find((e) => e.eventId?.toString() === $form.eventId.toString())
			?.categories.find((c) => String(c.id) === String($form.categoryId))
	);
	let previewRequired = $derived(category == null || isPreviewRequired(category.mediaType));
	const maxUploadSize = Number(PUBLIC_MAX_UPLOAD_SIZE) || 10 * 1024 * 1024;
	let showRecording = $derived(category != null && categoryAcceptsRecording(category.mediaType));
	$effect(() => {
		if (!showRecording && $form.recordingId != null) $form.recordingId = undefined;
	});

	async function validateRecording(file: File) {
		const sniffed = (await fileTypeFromBlob(file))?.mime ?? '';
		const message = await checkRecordingFile(file, sniffed, maxUploadSize);
		return message && $t(message);
	}
	$effect(() => {
		isValid =
			createEntrySchema
				.pick({
					mediaId: true,
					thumbnailId: true,
					previewId: true,
					proofId: true,
					recordingId: true
				})
				.safeParse($form).success &&
			(!previewRequired || $form.previewId != null);
	});
</script>

<section>
	<SubmittingTo />
	<Divider class="my-xl" />
	<MediaRow />
	<div class="mt-sm w-full">
		<FileField
			customUploadUrl="/api/uploads/preview"
			mediaType="image"
			maxFileSize={1024 * 1024 * 10}
			field="previewId"
			label={previewRequired ? 'Preview' : $t('Preview (optional)')}
			labelProps={{ class: 'text-2xl font-bold' }}
		/>
		{#if !previewRequired}
			<p class="text-shade-300">{$t('Your cover art, if the track has some.')}</p>
		{/if}
	</div>
	<div class="mt-sm w-full">
		<FileField
			customUploadUrl="/api/uploads/proof"
			mediaType="archive"
			maxFileSize={1024 * 1024 * 512}
			field="proofId"
			label="Proof (optional)"
			labelProps={{ class: 'text-2xl font-bold' }}
		/>
	</div>
	{#if showRecording}
		<div class="mt-sm w-full" id="recording-field">
			<FileField
				mediaType="video"
				maxFileSize={maxUploadSize}
				field="recordingId"
				label="Recording (optional)"
				labelProps={{ class: 'text-2xl font-bold' }}
				validate={validateRecording}
			/>
			<p class="text-shade-300 mt-xs">{$t(RECORDING_NUDGE)}</p>
		</div>
	{/if}
	<Divider class="my-xl" />
	<div class="gap-sm flex flex-col">
		<h3>What are the different files for?</h3>
		<h4>Media</h4>
		<p class="text-shade-300">
			This is the file that will be portrayed on the website for viewers to enjoy and vote on. Make
			sure it’s properly compressed. We suggest using a software like Handbrake to compress your
			video to fit within the requirements.
		</p>
		<h4>Preview</h4>
		<p class="text-shade-300">
			This is the image that will be portrayed on the website for viewers to enjoy and vote on. Make
			it pop, but don’t clickbait...
		</p>
		{#if showRecording}
			<h4>Recording (optional)</h4>
			<p class="text-shade-300">
				A video of your Entry running, up to 1920x1080, mp4 or mov. It plays on the Entry page and
				in the Screening.
			</p>
		{/if}
		<h4>Proof (optional)</h4>
		<p class="text-shade-300">
			If the category requires it, you will upload a compressed file with suggested proof of
			authorship here.
		</p>
	</div>
</section>
