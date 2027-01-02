<script lang="ts">
	import Button from '#lib/components/Button.svelte';
	import DialogCloseButton from '#lib/components/DialogCloseButton.svelte';
	import FormMessage from '#lib/components/Form/FormMessage.svelte';
	import GenericForm from '#lib/components/Form/GenericForm.svelte';
	import SelectField from '#lib/components/Form/SelectField.svelte';
	import TextAreaField from '#lib/components/Form/TextAreaField.svelte';
	import { t } from '#lib/i18n';
	import type { publishNoticeSchema } from '#lib/schemas/notice';
	import { noticeLevels } from '#lib/types/notice';
	import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
	import { Dialog, Separator } from 'bits-ui';
	import PrefillNotice from './PrefillNotice.svelte';
	import NoticePreview from './NoticePreview.svelte';
	import type { Infer, SuperValidated } from 'sveltekit-superforms';

	interface Props {
		isOpen: boolean;
		form: SuperValidated<Infer<typeof publishNoticeSchema>, SuperFormMessage>;
		initial?: Infer<typeof publishNoticeSchema> | null;
	}

	let { isOpen = $bindable(), form, initial = null }: Props = $props();

	const levelItems = $derived(
		noticeLevels.map((level) => ({ value: level, label: $t(`notice_${level}`) }))
	);
</script>

<Dialog.Root bind:open={isOpen}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/80" />
		<Dialog.Content
			class="card border-muted-foreground bg-bg fixed top-1/2 left-1/2 z-50 w-full max-w-(--mw-dialog-mobile) -translate-x-1/2 -translate-y-1/2 overflow-hidden border p-0 shadow-lg outline-none sm:max-w-(--breakpoint-sm) md:w-full"
		>
			<Dialog.Title
				class="h-form bg-muted-background flex w-full flex-col items-center justify-center font-bold"
			>
				{$t('notice_publish')}
			</Dialog.Title>
			<Separator.Root class="bg-divider h-px" />

			<div class="gap-xl p-xl flex flex-col">
				<Dialog.Description class="text-foreground-alt">
					{$t('notice_description')}
				</Dialog.Description>

				<GenericForm
					data={form}
					action="?/publish"
					options={{ resetForm: true }}
					onFormValid={() => (isOpen = false)}
				>
					<SelectField
						type="single"
						field="level"
						label={$t('notice_level')}
						items={levelItems}
						contentProps={{ class: 'z-60' }}
					/>
					<TextAreaField field="message" label={$t('notice_message')} rows={3} />
					{#if initial != null}
						<PrefillNotice {initial} />
					{/if}
					<NoticePreview />
					<FormMessage />
					<div class="flex w-full justify-end">
						<Button type="submit">{$t('notice_publish')}</Button>
					</div>
				</GenericForm>
			</div>
			<DialogCloseButton />
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
