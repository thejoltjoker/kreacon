import { db } from '#lib/server/db';
import { events, tickets, users } from '#lib/server/db/schema';
import { hashPassword } from '#lib/server/utils';
import { expect, test } from '@playwright/test';
import { and, eq, inArray } from 'drizzle-orm';

/*
 * Needs the e2e server's E2E_FORGE_CLIENT_IP=true (set in playwright.config.ts), so Playwright can
 * send x-client-ip, and CHECK_IN_CACHE_TTL_MS=0 so an Event inserted here is seen at once.
 */
const VENUE_IP = '203.0.113.7';
const EVENT_SLUG = 'e2e-check-in-event';
const EMAILS = {
	verified: 'check-in.verified@example.com',
	unverified: 'check-in.unverified@example.com',
	revoked: 'check-in.revoked@example.com'
};
const DAY_MS = 24 * 60 * 60 * 1000;

let eventId: number;

async function createUser(email: string, verified: boolean) {
	const [user] = await db
		.insert(users)
		.values({
			email,
			username: email.split('@')[0].replace(/\./g, '_'),
			password: await hashPassword('password'),
			emailVerifiedAt: verified ? new Date() : null
		})
		.returning();
	return user;
}

async function ticketsFor(email: string) {
	const user = await db.query.users.findFirst({ where: eq(users.email, email) });
	if (!user) return [];
	return db.query.tickets.findMany({
		where: and(eq(tickets.userId, user.id), eq(tickets.eventId, eventId))
	});
}

async function cleanup() {
	const found = await db.query.users.findMany({
		where: inArray(users.email, Object.values(EMAILS))
	});
	const ids = found.map((user) => user.id);
	if (ids.length > 0) await db.delete(tickets).where(inArray(tickets.userId, ids));
	const event = await db.query.events.findFirst({ where: eq(events.slug, EVENT_SLUG) });
	if (event) {
		await db.delete(tickets).where(eq(tickets.eventId, event.id));
		await db.delete(events).where(eq(events.id, event.id));
	}
	await db.delete(users).where(inArray(users.email, Object.values(EMAILS)));
}

test.beforeAll(async () => {
	await cleanup();
	const now = Date.now();
	const [event] = await db
		.insert(events)
		.values({
			name: 'E2E Check-in Event',
			slug: EVENT_SLUG,
			tagline: 'Running now',
			description: 'A running Event on a test venue network',
			submissionsOpenAt: new Date(now - DAY_MS),
			submissionsCloseAt: new Date(now + DAY_MS),
			votingOpenAt: new Date(now + DAY_MS),
			votingCloseAt: new Date(now + 2 * DAY_MS),
			venueNetwork: ['203.0.113.0/24']
		})
		.returning();
	eventId = event.id;
	await createUser(EMAILS.verified, true);
	await createUser(EMAILS.unverified, false);
	const revoked = await createUser(EMAILS.revoked, true);
	await db.insert(tickets).values({
		userId: revoked.id,
		eventId,
		origin: 'booking',
		code: 'E2E-CHECK-IN-REVOKED',
		status: 'revoked'
	});
});

test.afterAll(cleanup);

async function login(page: import('@playwright/test').Page, email: string) {
	await page.goto('/login');
	await page.locator('input[name="email"]').fill(email);
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForURL('/profile');
}

test('verified User on the venue network gets a check_in Ticket and one dialog', async ({
	page
}) => {
	await page.context().setExtraHTTPHeaders({ 'x-client-ip': VENUE_IP });
	await login(page, EMAILS.verified);

	const dialog = page.getByTestId('check-in-dialog');
	await expect(dialog).toContainText("You've got a Ticket for");
	await expect(dialog).toContainText('E2E Check-in Event');

	const created = await ticketsFor(EMAILS.verified);
	expect(created).toHaveLength(1);
	expect(created[0].origin).toBe('check_in');
	expect(created[0].status).toBe('active');

	await page.reload();
	await expect(page.getByTestId('check-in-dialog')).toHaveCount(0);
	expect(await ticketsFor(EMAILS.verified)).toHaveLength(1);
});

test('no Ticket off the venue network', async ({ page }) => {
	await page.context().setExtraHTTPHeaders({ 'x-client-ip': '198.51.100.9' });
	await login(page, EMAILS.verified);
	await expect(page.getByTestId('check-in-dialog')).toHaveCount(0);
});

test('unverified User is not checked in', async ({ page }) => {
	await page.context().setExtraHTTPHeaders({ 'x-client-ip': VENUE_IP });
	await page.goto('/login');
	await page.locator('input[name="email"]').fill(EMAILS.unverified);
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForLoadState('networkidle');
	await page.goto('/');
	await expect(page.getByTestId('check-in-dialog')).toHaveCount(0);
	expect(await ticketsFor(EMAILS.unverified)).toHaveLength(0);
});

test('a revoked Ticket stays revoked', async ({ page }) => {
	await page.context().setExtraHTTPHeaders({ 'x-client-ip': VENUE_IP });
	await login(page, EMAILS.revoked);
	await expect(page.getByTestId('check-in-dialog')).toHaveCount(0);
	const [ticket] = await ticketsFor(EMAILS.revoked);
	expect(ticket.status).toBe('revoked');
	expect(ticket.origin).toBe('booking');
});
