import { db } from '#lib/server/db';
import {
	categories,
	reactions,
	entries,
	eventCategories,
	events,
	files,
	tickets,
	users,
	votes
} from '#lib/server/db/schema';
import { hashPassword } from '#lib/server/utils';
import { expect, test } from '@playwright/test';
import { eq, inArray } from 'drizzle-orm';
import { loginAs } from '../../../../_e2e/login';
import { encodeCheckInFlash, CHECK_IN_FLASH_COOKIE } from '#lib/server/checkIn/checkInFlash';

/*
 * Posting an on-air state needs an Admin session (john.doe@example.com in the seed).
 */
const SLUG = 'e2e-companion-event';
const EMAILS = {
	holder: 'companion.holder@example.com',
	noTicket: 'companion.noticket@example.com',
	author: 'companion.author@example.com'
};
const ENTRY_ID = 'E2eCompanionEntry';
const DAY_MS = 24 * 60 * 60 * 1000;

let eventId: number;

async function createUser(email: string) {
	const [user] = await db
		.insert(users)
		.values({
			email,
			username: email.split('@')[0].replace(/\./g, '_'),
			password: await hashPassword('password'),
			emailVerifiedAt: new Date()
		})
		.returning();
	return user;
}

async function cleanup() {
	const event = await db.query.events.findFirst({ where: eq(events.slug, SLUG) });
	if (event) {
		await db.delete(votes).where(eq(votes.entryId, ENTRY_ID));
		await db.delete(reactions).where(eq(reactions.entryId, ENTRY_ID));
		await db.delete(entries).where(eq(entries.eventId, event.id));
		await db.delete(tickets).where(eq(tickets.eventId, event.id));
		await db.delete(eventCategories).where(eq(eventCategories.eventId, event.id));
		await db.delete(events).where(eq(events.id, event.id));
	}
	await db.delete(categories).where(eq(categories.slug, 'e2e-companion-category'));
	await db.delete(users).where(inArray(users.email, Object.values(EMAILS)));
}

test.beforeAll(async () => {
	await cleanup();
	const now = Date.now();
	const [event] = await db
		.insert(events)
		.values({
			name: 'E2E Companion Event',
			slug: SLUG,
			tagline: 'Live',
			description: 'An Event with a running Screening',
			submissionsOpenAt: new Date(now - 3 * DAY_MS),
			submissionsCloseAt: new Date(now - 2 * DAY_MS),
			votingOpenAt: new Date(now - DAY_MS),
			votingCloseAt: new Date(now + DAY_MS)
		})
		.returning();
	eventId = event.id;
	const [category] = await db
		.insert(categories)
		.values({
			name: 'E2E Companion Category',
			slug: 'e2e-companion-category',
			description: 'Category',
			mediaType: 'image'
		})
		.returning();
	await db.insert(eventCategories).values({ eventId, categoryId: category.id });
	const holder = await createUser(EMAILS.holder);
	await createUser(EMAILS.noTicket);
	const author = await createUser(EMAILS.author);
	await db.insert(tickets).values({ userId: holder.id, eventId, origin: 'issue' });
	const [authorTicket] = await db
		.insert(tickets)
		.values({ userId: author.id, eventId, origin: 'issue' })
		.returning();
	const [media] = await db
		.insert(files)
		.values({ type: 'image/png', url: '/images/audio-stand-in.png', name: 'a.png', size: 1 })
		.returning();
	await db.insert(entries).values({
		id: ENTRY_ID,
		userId: author.id,
		categoryId: category.id,
		eventId,
		ticketId: authorTicket.id,
		status: 'published',
		title: 'Companion Entry',
		license: 'cc-by',
		mediaId: media.id,
		previewId: media.id
	});
});

test.afterAll(cleanup);

async function postOnAir(browser: import('@playwright/test').Browser, state: object) {
	const context = await browser.newContext();
	const page = await context.newPage();
	await loginAs(page, 'john.doe@example.com');
	const response = await context.request.post(`/admin/events/${eventId}/screening/live`, {
		data: state
	});
	expect(response.ok()).toBe(true);
	await context.close();
}

test('a Ticket holder sees the Entry on screen and can Vote', async ({ page, browser }) => {
	await postOnAir(browser, { kind: 'entry', entryId: ENTRY_ID });
	await loginAs(page, EMAILS.holder);
	await page.goto(`/events/${SLUG}/live`);

	await expect(page.getByTestId('live-pill')).toContainText('Live');
	await expect(page.getByTestId('live-entry')).toContainText('Companion Entry');

	const toggle = page.getByTestId('live-entry').getByTestId('vote-toggle');
	await toggle.click();
	await expect(toggle).toContainText('Voted');
	await expect
		.poll(
			async () => (await db.query.votes.findMany({ where: eq(votes.entryId, ENTRY_ID) })).length
		)
		.toBe(1);

	await page.reload();
	await expect(page.getByTestId('live-entry').getByTestId('vote-toggle')).toContainText('Voted');
});

test('a Ticket holder can react from the pad', async ({ page, browser }) => {
	await postOnAir(browser, { kind: 'entry', entryId: ENTRY_ID });
	await loginAs(page, EMAILS.holder);
	await page.goto(`/events/${SLUG}/live`);
	await page.getByTestId('reaction-🔥').click();
	await expect
		.poll(
			async () =>
				(await db.query.reactions.findMany({ where: eq(reactions.entryId, ENTRY_ID) })).length
		)
		.toBe(1);
});

test('a User without a Ticket sees the Wi-Fi notice and cannot Vote', async ({ page, browser }) => {
	await postOnAir(browser, { kind: 'entry', entryId: ENTRY_ID });
	await loginAs(page, EMAILS.noTicket);
	await page.goto(`/events/${SLUG}/live`);

	await expect(page.getByTestId('viewer-notice')).toContainText('Join the venue Wi-Fi to vote');
	await expect(page.getByTestId('live-entry').getByTestId('vote-toggle')).toHaveCount(0);
	await expect(page.getByTestId('reaction-🔥')).toBeEnabled();
});

test('a signed-out visitor is sent to sign in and back', async ({ page, browser }) => {
	await postOnAir(browser, { kind: 'entry', entryId: ENTRY_ID });
	await page.goto(`/events/${SLUG}/live`);
	await expect(page.getByTestId('viewer-notice')).toContainText('Sign in to vote and react');
	await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
		'href',
		`/login?redirect=${encodeURIComponent(`/events/${SLUG}/live`)}`
	);
});

test('the companion shows its own check-in dialog, not the generic one', async ({ page }) => {
	await loginAs(page, EMAILS.holder);
	await page.context().addCookies([
		{
			name: CHECK_IN_FLASH_COOKIE,
			value: encodeCheckInFlash({ slug: SLUG, name: 'E2E Companion Event' }),
			url: page.url()
		}
	]);
	await page.goto(`/events/${SLUG}/live`);
	await expect(page.getByTestId('companion-check-in-dialog')).toContainText(
		"You're on the E2E Companion Event network, so you got a Ticket. You can vote now."
	);
	await expect(page.getByTestId('check-in-dialog')).toHaveCount(0);
	await page.getByRole('button', { name: 'Start voting' }).click();
	await expect(page.getByTestId('companion-check-in-dialog')).toHaveCount(0);
});

test('the companion ignores a check-in flash for another Event', async ({ page }) => {
	await loginAs(page, EMAILS.holder);
	await page.context().addCookies([
		{
			name: CHECK_IN_FLASH_COOKIE,
			value: encodeCheckInFlash({ slug: 'some-other-event', name: 'Other' }),
			url: page.url()
		}
	]);
	await page.goto(`/events/${SLUG}/live`);
	await expect(page.getByTestId('companion-check-in-dialog')).toHaveCount(0);
	await expect(page.getByTestId('check-in-dialog')).toHaveCount(0);
});
