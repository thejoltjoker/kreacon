import { and, gt, lte } from 'drizzle-orm';
import { events } from '#lib/server/db/schema';

export const submissionWindowOpen = (now: Date) =>
	and(lte(events.submissionsOpenAt, now), gt(events.submissionsCloseAt, now));

export const isSubmissionOpen = (
	event: { submissionsOpenAt: Date; submissionsCloseAt: Date },
	now: Date
) => event.submissionsOpenAt <= now && event.submissionsCloseAt > now;
