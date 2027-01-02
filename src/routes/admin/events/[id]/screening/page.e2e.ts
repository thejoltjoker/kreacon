import { db } from '#lib/server/db';
import { events, files, screenings } from '#lib/server/db/schema';
import { expect, test, type Page } from '@playwright/test';
import { eq, inArray } from 'drizzle-orm';
import { StatusCodes } from 'http-status-codes';
import { mkdtemp, open, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loginAs } from '../../../../_e2e/login';

const EVENT_NAME = 'Mesozoic Masterpieces';
const MUSIC_EVENT_NAME = 'Open Canvas';

async function openScreeningFromEvents(page: Page, eventName: string) {
	await page.goto('/admin/events');
	const row = page
		.locator('.entity-list li')
		.filter({ has: page.getByText(eventName, { exact: true }) });
	await row.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Screening' }).click();
	await page.waitForURL(/\/admin\/events\/\d+\/screening/);
}

function silentWav(name: string, mimeType = 'audio/wav') {
	const samples = 800;
	const buffer = Buffer.alloc(44 + samples * 2);
	buffer.write('RIFF', 0);
	buffer.writeUInt32LE(36 + samples * 2, 4);
	buffer.write('WAVEfmt ', 8);
	buffer.writeUInt32LE(16, 16);
	buffer.writeUInt16LE(1, 20);
	buffer.writeUInt16LE(1, 22);
	buffer.writeUInt32LE(8000, 24);
	buffer.writeUInt32LE(16000, 28);
	buffer.writeUInt16LE(2, 32);
	buffer.writeUInt16LE(16, 34);
	buffer.write('data', 36);
	buffer.writeUInt32LE(samples * 2, 40);
	return { name, mimeType, buffer };
}

async function chooseTrack(
	page: Page,
	file: string | { name: string; mimeType: string; buffer: Buffer }
) {
	const chooser = page.waitForEvent('filechooser');
	await page.getByTestId('music').getByRole('button', { name: 'Browse...' }).click();
	await (await chooser).setFiles(file);
}

async function uploadTrack(page: Page, file: { name: string; mimeType: string; buffer: Buffer }) {
	await chooseTrack(page, file);
	await page.getByRole('button', { name: 'Upload track' }).click();
}

async function seedTracks(eventName: string, names: string[]) {
	const event = await db.query.events.findFirst({ where: eq(events.name, eventName) });
	expect(event, `seeded Event ${eventName}`).toBeDefined();
	const rows = await db
		.insert(files)
		.values(
			names.map((name) => ({
				name,
				type: 'audio/wav',
				url: `http://localhost/${name}`,
				size: 1600
			}))
		)
		.returning({ id: files.id });
	await db
		.insert(screenings)
		.values({ eventId: event!.id, seed: 1, musicFileIds: rows.map((row) => row.id) })
		.onConflictDoUpdate({
			target: screenings.eventId,
			set: { musicFileIds: rows.map((row) => row.id) }
		});
}

async function clearTracks(eventName: string) {
	const event = await db.query.events.findFirst({ where: eq(events.name, eventName) });
	const screening = event
		? await db.query.screenings.findFirst({ where: eq(screenings.eventId, event.id) })
		: undefined;
	if (!screening) return;
	await db.update(screenings).set({ musicFileIds: [] }).where(eq(screenings.id, screening.id));
	if (screening.musicFileIds.length > 0) {
		await db.delete(files).where(inArray(files.id, screening.musicFileIds));
	}
}

async function saveScreening(page: Page) {
	const saved = page.waitForResponse(
		(response) => response.url().includes('?/save') && response.request().method() === 'POST'
	);
	await page.getByRole('button', { name: 'Save' }).click();
	await saved;
}

function trackNames(page: Page) {
	return page.getByTestId('music-track').locator('span.font-bold');
}

async function removeAllTracks(page: Page) {
	while ((await page.getByTestId('music-track').count()) > 0) {
		const before = await page.getByTestId('music-track').count();
		await page
			.getByTestId('music-track')
			.first()
			.getByRole('button', { name: /^Remove/ })
			.click();
		await expect(page.getByTestId('music-track')).toHaveCount(before - 1);
	}
}

function categoryNames(page: Page) {
	return page.getByTestId('category-order-item').locator('span.font-bold');
}

const DUPLICATE_NAME = 'Screening Duplicate Event';

test.afterAll(async () => {
	await db.delete(events).where(eq(events.name, DUPLICATE_NAME));
});

test('Admin reorders Categories, re-rolls, locks and saves a Screening', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await openScreeningFromEvents(page, EVENT_NAME);
	await expect(page.getByRole('heading', { level: 1, name: EVENT_NAME })).toBeVisible();

	await expect(categoryNames(page).nth(1)).toBeVisible();
	const before = await categoryNames(page).allInnerTexts();
	await page.getByRole('button', { name: `Move down: ${before[0]}` }).click();
	await expect(categoryNames(page).nth(1)).toHaveText(before[0]);
	const reordered = await categoryNames(page).allInnerTexts();

	const seedBefore = await page.getByTestId('seed').innerText();
	await page.getByRole('button', { name: 'Re-roll' }).click();
	await expect(page.getByTestId('seed')).not.toHaveText(seedBefore);
	const seedAfter = await page.getByTestId('seed').innerText();

	await page.getByLabel('Still seconds').fill('20');
	await page.getByRole('button', { name: 'Lock', exact: true }).click();
	await expect(page.getByTestId('lock-status')).toHaveText('Locked');
	await saveScreening(page);
	await expect(page.getByTestId('last-changed')).toContainText('Last changed');

	await page.reload();
	await expect(categoryNames(page)).toHaveText(reordered);
	await expect(page.getByTestId('seed')).toHaveText(seedAfter);
	await expect(page.getByTestId('lock-status')).toHaveText('Locked');
	await expect(page.getByLabel('Still seconds')).toHaveValue('20');
	await expect(page.getByTestId('plan-entry').first()).toBeVisible();

	await page.getByRole('button', { name: 'Unlock' }).click();
	await page.getByLabel('Still seconds').fill('15');
	await saveScreening(page);
	await page.reload();
	await expect(page.getByTestId('lock-status')).toHaveText('Unlocked');
});

test('Admin uploads a Screening music track', async ({ page }) => {
	test.setTimeout(60_000);
	await loginAs(page, 'john.doe@example.com');
	await openScreeningFromEvents(page, MUSIC_EVENT_NAME);
	await clearTracks(MUSIC_EVENT_NAME);
	await page.reload();

	await uploadTrack(page, silentWav('first.wav'));
	await expect(page.getByTestId('music-track')).toHaveCount(1);
	await expect(trackNames(page)).toHaveText(['first.wav']);

	await removeAllTracks(page);
	await expect(page.getByText('No music tracks yet')).toBeVisible();
});

test('Admin reorders and removes Screening music', async ({ page }) => {
	test.setTimeout(60_000);
	await clearTracks(MUSIC_EVENT_NAME);
	await seedTracks(MUSIC_EVENT_NAME, ['first.wav', 'second.wav']);
	try {
		await loginAs(page, 'john.doe@example.com');
		await openScreeningFromEvents(page, MUSIC_EVENT_NAME);
		await expect(trackNames(page)).toHaveText(['first.wav', 'second.wav']);

		await page.getByRole('button', { name: 'Move up: second.wav' }).click();
		await expect(page.getByTestId('music-track').first()).toContainText('second.wav');
		await page.reload();
		await expect(trackNames(page)).toHaveText(['second.wav', 'first.wav']);

		await page.getByRole('button', { name: 'Remove: second.wav' }).click();
		await expect(page.getByTestId('music-track')).toHaveCount(1);
		await page.reload();
		await expect(trackNames(page)).toHaveText(['first.wav']);

		await removeAllTracks(page);
		await expect(page.getByText('No music tracks yet')).toBeVisible();
	} finally {
		await clearTracks(MUSIC_EVENT_NAME);
	}
});

test('Screening music rejects wrong formats and oversize files', async ({ page }) => {
	test.setTimeout(60_000);
	await loginAs(page, 'john.doe@example.com');
	await openScreeningFromEvents(page, MUSIC_EVENT_NAME);
	const music = page.getByTestId('music');

	await uploadTrack(page, silentWav('track.ogg', 'audio/ogg'));
	await expect(music).toContainText('must be an mp3 or wav file');
	await expect(page.getByTestId('music-track')).toHaveCount(0);

	await page.reload();
	const limitMb = Number((await music.getByText(/^Max\. \d+/).innerText()).match(/\d+/)![0]);
	const dir = await mkdtemp(join(tmpdir(), 'kreacon-e2e-'));
	try {
		const path = join(dir, 'huge.wav');
		const handle = await open(path, 'w');
		await handle.truncate(limitMb * 1024 * 1024 + 1);
		await handle.close();
		await chooseTrack(page, path);
		await page.getByRole('button', { name: 'Upload track' }).click();
		await expect(music).toContainText('exceeds the maximum file size');
		await expect(page.getByTestId('music-track')).toHaveCount(0);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test('Duplicate copies the Screening timings and nothing else', async ({ page }) => {
	test.setTimeout(60_000);
	await loginAs(page, 'john.doe@example.com');
	await openScreeningFromEvents(page, 'Debug Derby');
	await page.getByLabel('Category card seconds').fill('7');
	await page.getByLabel('Entry card seconds').fill('8');
	await page.getByLabel('Still seconds').fill('9');
	await page.getByRole('button', { name: 'Lock', exact: true }).click();
	await saveScreening(page);
	await expect(page.getByTestId('last-changed')).toContainText('Last changed');
	await seedTracks('Debug Derby', ['duplicate-check.wav']);
	await page.reload();
	await expect(page.getByTestId('music-track')).toHaveCount(1);

	await page.goto('/admin/events');
	const sourceRow = page
		.locator('.entity-list li')
		.filter({ has: page.getByText('Debug Derby', { exact: true }) });
	await sourceRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Duplicate' }).click();
	await page.waitForURL(/\/admin\/events\/create\?from=\d+/);
	await page.locator('input[name="name"]').fill(DUPLICATE_NAME);
	await page.getByRole('button', { name: 'Create Event' }).click();
	await page.waitForURL('/admin/events');

	await openScreeningFromEvents(page, DUPLICATE_NAME);
	await expect(page.getByLabel('Category card seconds')).toHaveValue('7');
	await expect(page.getByLabel('Entry card seconds')).toHaveValue('8');
	await expect(page.getByLabel('Still seconds')).toHaveValue('9');
	await expect(page.getByTestId('lock-status')).toHaveText('Unlocked');
	await expect(page.getByTestId('music-track')).toHaveCount(0);

	await clearTracks('Debug Derby');
	await openScreeningFromEvents(page, 'Debug Derby');
	await page.getByRole('button', { name: 'Unlock' }).click();
	await saveScreening(page);
	await expect(page.getByTestId('lock-status')).toHaveText('Unlocked');
});

test('Non-admins get 403 on the Screening page and on saving', async ({ page }) => {
	await loginAs(page, 'alice.smith@example.com');
	const response = await page.goto('/admin/events/1/screening');
	expect(response?.status()).toBe(StatusCodes.FORBIDDEN);

	const save = await page.request.post('/admin/events/1/screening?/save', {
		form: { seed: '1', locked: 'false' },
		headers: { origin: new URL(page.url()).origin }
	});
	expect(save.status()).toBe(StatusCodes.FORBIDDEN);
});
