import { db } from '#lib/server/db';
import { events, tickets, users } from '#lib/server/db/schema';
import { hashPassword } from '#lib/server/utils';
import { expect, test, type APIResponse, type Page } from '@playwright/test';
import { eq } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import { loginAs } from '../../../_e2e/login';

const REVOKED_MESSAGE = 'Your Ticket for this Event was revoked';
const NO_TICKET_MESSAGE = 'User does not have a ticket for this event';
// Seeded Categories, in seed order.
const ARCHEOLOGICAL_PHOTOGRAPHY = 1;
const PREHISTORIC_SOUNDS = 2;

// A throwaway User with no Tickets, so shared seed Users keep their Ticket counts.
const NEWCOMER_EMAIL = 'test.create.entry.newcomer@example.com';
const NEWCOMER_USERNAME = 'test_create_entry_newcomer';

test.describe.configure({ mode: 'serial' });

async function deleteNewcomer() {
	const newcomer = await db.query.users.findFirst({ where: eq(users.email, NEWCOMER_EMAIL) });
	if (newcomer) {
		await db.delete(tickets).where(eq(tickets.userId, newcomer.id));
		await db.delete(users).where(eq(users.id, newcomer.id));
	}
}

test.beforeAll(async () => {
	await deleteNewcomer();
	await db.insert(users).values({
		email: NEWCOMER_EMAIL,
		username: NEWCOMER_USERNAME,
		password: await hashPassword('password'),
		emailVerifiedAt: new Date()
	});
});

test.afterAll(deleteNewcomer);

async function eventIdByName(name: string) {
	const event = await db.query.events.findFirst({ where: eq(events.name, name) });
	expect(event, `seeded Event ${name}`).toBeDefined();
	return event!.id;
}

async function submitEntry(
	page: Page,
	opts: { eventId: number; categoryId: number; title: string; withPreview?: boolean }
) {
	return page.request.post('/entries/create', {
		headers: { origin: new URL(page.url()).origin, accept: 'application/json' },
		form: {
			eventId: String(opts.eventId),
			categoryId: String(opts.categoryId),
			title: opts.title,
			mediaId: crypto.randomUUID(),
			...(opts.withPreview === false ? {} : { previewId: crypto.randomUUID() }),
			license: 'cc0'
		},
		maxRedirects: 0
	});
}

/** A JSON action request reports the success redirect in the body rather than as a 303. */
async function expectRedirectToEntry(response: APIResponse) {
	expect(response.status()).toBe(StatusCodes.OK);
	const body = (await response.json()) as { type: string; status: number; location: string };
	expect(body).toMatchObject({ type: 'redirect', status: StatusCodes.SEE_OTHER });
	expect(body.location).toMatch(/^\/entries\/\w+$/);
	return body.location;
}

test('User submits without a Ticket when Ticket required is off, and reuses the issued Ticket', async ({
	page
}) => {
	test.setTimeout(90_000);
	const openFloorId = await eventIdByName('Open Floor');

	await loginAs(page, NEWCOMER_EMAIL);

	// The create Entry page lists the Event without a Ticket, but not Events needing one.
	await page.goto('/entries/create');
	await page.getByRole('combobox', { name: 'Event' }).click();
	await expect(page.getByRole('option', { name: 'Open Floor' })).toBeVisible();
	await expect(page.getByRole('option', { name: 'Fossil Finds' })).toHaveCount(0);
	await page.keyboard.press('Escape');

	const first = await submitEntry(page, {
		eventId: openFloorId,
		categoryId: ARCHEOLOGICAL_PHOTOGRAPHY,
		title: 'First open entry'
	});
	await expectRedirectToEntry(first);

	// A second Entry in the same Event reuses the Ticket. It is audio, so it needs no Preview.
	const second = await submitEntry(page, {
		eventId: openFloorId,
		categoryId: PREHISTORIC_SOUNDS,
		title: 'Second open entry',
		withPreview: false
	});
	const secondLocation = await expectRedirectToEntry(second);
	await page.goto(secondLocation);
	await expect(page.locator('media-poster-image')).toHaveAttribute(
		'src',
		'/images/audio-stand-in.png'
	);

	await page.goto('/profile');
	await expect(page.getByText('Open Floor')).toHaveCount(1);

	// Admin Tickets list: the issued Ticket plus barney's revoked one.
	await page.context().clearCookies();
	await loginAs(page, 'john.doe@example.com');
	await page.goto(`/admin/tickets?event=${openFloorId}`);
	await expect(page.locator('.pagination')).toContainText('of 2');
	await expect(page.locator('.entity-list')).toContainText(NEWCOMER_USERNAME);
});

test('Revoked User is rejected and not issued a new Ticket', async ({ page }) => {
	test.setTimeout(60_000);
	const openFloorId = await eventIdByName('Open Floor');

	await loginAs(page, 'barney.rubble@example.com');
	const response = await submitEntry(page, {
		eventId: openFloorId,
		categoryId: ARCHEOLOGICAL_PHOTOGRAPHY,
		title: 'Revoked attempt'
	});
	expect(response.status()).toBe(StatusCodes.FORBIDDEN);
	expect(await response.text()).toContain(REVOKED_MESSAGE);

	// The Event is not offered to a revoked User.
	await page.goto('/entries/create');
	await page.getByRole('combobox', { name: 'Event' }).click();
	await expect(page.getByRole('option', { name: 'Open Floor' })).toHaveCount(0);
});

test('Event with Ticket required still blocks a User without a Ticket', async ({ page }) => {
	test.setTimeout(60_000);
	const fossilFindsId = await eventIdByName('Fossil Finds');

	await loginAs(page, NEWCOMER_EMAIL);
	const response = await submitEntry(page, {
		eventId: fossilFindsId,
		categoryId: ARCHEOLOGICAL_PHOTOGRAPHY,
		title: 'No ticket attempt'
	});
	expect(response.status()).toBe(StatusCodes.FORBIDDEN);
	expect(await response.text()).toContain(NO_TICKET_MESSAGE);
});

test('An image Entry must come with a Preview', async ({ page }) => {
	test.setTimeout(60_000);
	const openFloorId = await eventIdByName('Open Floor');

	await loginAs(page, NEWCOMER_EMAIL);
	const response = await submitEntry(page, {
		eventId: openFloorId,
		categoryId: ARCHEOLOGICAL_PHOTOGRAPHY,
		title: 'Image without Preview',
		withPreview: false
	});
	expect(response.status()).toBe(StatusCodes.BAD_REQUEST);
});
