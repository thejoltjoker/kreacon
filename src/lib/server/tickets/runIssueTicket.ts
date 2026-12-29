import { db } from '#lib/server/db';
import { events, tickets, users } from '#lib/server/db/schema';
import { createBackendLogger } from '#lib/server/logger';
import { checkIssueTicketHolder, decideIssueTicketAction } from '#lib/server/tickets/issueTicket';
import { and, eq } from 'drizzle-orm';

const logger = createBackendLogger('admin/tickets');

export type IssueTicketRunResult =
	| { kind: 'holder_error'; field: 'userId'; message: string }
	| { kind: 'event_missing' }
	| { kind: 'active_holder' }
	| { kind: 'error' }
	| { kind: 'success'; username: string };

type ResolvedTargets =
	| { kind: 'holder_error'; field: 'userId'; message: string }
	| { kind: 'event_missing' }
	| { kind: 'ok'; username: string };

async function resolveIssueTargets(userId: string, eventId: number): Promise<ResolvedTargets> {
	const holder = await db.query.users.findFirst({
		where: eq(users.id, userId),
		columns: { id: true, username: true, status: true }
	});
	const holderCheck = checkIssueTicketHolder(holder);
	if (!holderCheck.ok) {
		return { kind: 'holder_error', field: holderCheck.field, message: holderCheck.message };
	}

	const event = await db.query.events.findFirst({
		where: eq(events.id, eventId),
		columns: { id: true }
	});
	if (!event) return { kind: 'event_missing' };

	return { kind: 'ok', username: holder!.username };
}

async function applyIssueTicketDecision(
	userId: string,
	eventId: number
): Promise<'ok' | 'active_holder'> {
	return db.transaction(async (tx) => {
		const [existing] = await tx
			.select()
			.from(tickets)
			.where(and(eq(tickets.userId, userId), eq(tickets.eventId, eventId)));

		const decision = decideIssueTicketAction(existing);
		if (decision.kind === 'reject_active') return 'active_holder';
		if (decision.kind === 'restore') {
			await tx
				.update(tickets)
				.set({ status: 'active', revokedAt: null, revokedBy: null })
				.where(eq(tickets.id, decision.ticketId));
			logger.info('Restored revoked ticket via issue', {
				ticketId: decision.ticketId,
				userId,
				eventId
			});
			return 'ok';
		}

		await tx.insert(tickets).values({ userId, eventId, origin: 'issue' });
		logger.info('Issued new ticket', { userId, eventId });
		return 'ok';
	});
}

async function executeIssueTicket(
	userId: string,
	eventId: number,
	username: string
): Promise<IssueTicketRunResult> {
	try {
		const result = await applyIssueTicketDecision(userId, eventId);
		if (result === 'active_holder') return { kind: 'active_holder' };
		return { kind: 'success', username };
	} catch (error) {
		logger.error('Failed to issue ticket', { error, userId, eventId });
		return { kind: 'error' };
	}
}

export async function runIssueTicket(
	userId: string,
	eventId: number
): Promise<IssueTicketRunResult> {
	const targets = await resolveIssueTargets(userId, eventId);
	if (targets.kind !== 'ok') return targets;
	return executeIssueTicket(userId, eventId, targets.username);
}
