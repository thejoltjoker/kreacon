import { publishNoticeSchema } from '#lib/schemas/notice';
import { getActiveNotice, listNotices, clearNotice, publishNotice } from '#lib/server/notices';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { fail } from '@sveltejs/kit';
import { StatusCodes } from 'http-status-codes';
import { message, superValidate, type Infer } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { adminCheck } from '../utils';
import type { Actions, PageServerLoad } from './$types';

const SCOPE = 'submit';

export const load = (async ({ locals }) => {
	adminCheck(locals);
	const [active, history] = await Promise.all([getActiveNotice(SCOPE), listNotices(SCOPE)]);
	const form = await superValidate<Infer<typeof publishNoticeSchema>, SuperFormMessage>(
		zod4(publishNoticeSchema),
		{ id: 'publishNotice' }
	);
	return {
		active: active ?? null,
		history,
		form,
		title: { text: 'Notices', href: '/admin/notices' }
	};
}) satisfies PageServerLoad;

export const actions = {
	publish: async ({ request, locals }) => {
		adminCheck(locals);
		const form = await superValidate<Infer<typeof publishNoticeSchema>, SuperFormMessage>(
			request,
			zod4(publishNoticeSchema),
			{ id: 'publishNotice' }
		);
		if (!form.valid) return fail(StatusCodes.BAD_REQUEST, { form });
		await publishNotice({ scope: SCOPE, ...form.data });
		return message(form, { status: 'success', text: 'Notice published' });
	},
	clear: async ({ locals }) => {
		adminCheck(locals);
		await clearNotice(SCOPE);
		return { cleared: true };
	}
} satisfies Actions;
