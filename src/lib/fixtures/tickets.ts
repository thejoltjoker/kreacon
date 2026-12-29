import type { Ticket } from '#lib/server/db/schema/ticket';
import { adminFixture, userFixture } from './users';

const timestamps = {
	createdAt: new Date('2025-02-01T12:00:00Z'),
	updatedAt: new Date('2025-02-01T12:00:00Z')
};

export const ticketFixture: Ticket = {
	id: '00000000-0000-4000-8000-0000000000a1',
	code: 'KRC-2025-PIXEL-0001',
	userId: userFixture.id,
	eventId: 1,
	status: 'active',
	origin: 'booking',
	revokedAt: null,
	revokedBy: null,
	...timestamps
};

export const revokedTicketFixture: Ticket = {
	...ticketFixture,
	id: '00000000-0000-4000-8000-0000000000a2',
	code: 'KRC-2025-PIXEL-0002',
	userId: adminFixture.id,
	status: 'revoked',
	revokedAt: new Date('2025-02-10T08:30:00Z'),
	revokedBy: adminFixture.id
};

const ticketFixtures: Ticket[] = [ticketFixture, revokedTicketFixture];
