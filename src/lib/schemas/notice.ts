import { noticeLevels } from '#lib/types/notice';
import { z } from 'zod/v4';

export const publishNoticeSchema = z.object({
	level: z.enum(noticeLevels),
	message: z
		.string()
		.trim()
		.min(1, { message: 'Message is required' })
		.max(500, { message: 'Message is too long' })
});
