import db from '#lib/server/db';
import { notices } from '#lib/server/db/schema';
import type { NoticeLevel, NoticeScope } from '#lib/types/notice';
import { createBackendLogger } from '#lib/server/logger';
import { and, desc, eq, isNull } from 'drizzle-orm';

const logger = createBackendLogger('notices');

export async function getActiveNotice(scope: NoticeScope) {
	try {
		return await db.query.notices.findFirst({
			where: and(eq(notices.scope, scope), isNull(notices.endedAt))
		});
	} catch (err) {
		logger.error('Failed to load the active Notice', { scope, err });
		return undefined;
	}
}

export async function listNotices(scope: NoticeScope) {
	return db.query.notices.findMany({
		where: eq(notices.scope, scope),
		orderBy: desc(notices.startedAt),
		limit: 50
	});
}

export async function publishNotice(input: {
	scope: NoticeScope;
	level: NoticeLevel;
	message: string;
}) {
	await db.transaction(async (tx) => {
		await tx
			.update(notices)
			.set({ endedAt: new Date() })
			.where(and(eq(notices.scope, input.scope), isNull(notices.endedAt)));
		await tx.insert(notices).values(input);
	});
}

export async function clearNotice(scope: NoticeScope) {
	await db
		.update(notices)
		.set({ endedAt: new Date() })
		.where(and(eq(notices.scope, scope), isNull(notices.endedAt)));
}
