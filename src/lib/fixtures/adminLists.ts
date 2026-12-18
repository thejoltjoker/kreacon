import { adminFixture, userFixture } from './users';
import { revokedTicketFixture, ticketFixture } from './tickets';

export const adminListItemFixtures = [
	{
		id: ticketFixture.id,
		name: userFixture.username,
		email: userFixture.email,
		status: ticketFixture.status,
		createdAt: ticketFixture.createdAt
	},
	{
		id: revokedTicketFixture.id,
		name: adminFixture.username,
		email: adminFixture.email,
		status: revokedTicketFixture.status,
		createdAt: revokedTicketFixture.createdAt
	}
];

export const adminIssueUserFixtures = [
	{
		id: userFixture.id,
		username: userFixture.username,
		email: userFixture.email,
		tickets: [{ eventId: 1, status: 'active' }]
	},
	{
		id: adminFixture.id,
		username: adminFixture.username,
		email: adminFixture.email,
		tickets: [{ eventId: 1, status: 'revoked' }]
	}
];
