import { expect, test, type Page } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { loginAs } from '../../../../_e2e/login';

const EVENT_NAME = 'Mesozoic Masterpieces';

async function openScreeningFromEvents(page: Page, eventName: string) {
	await page.goto('/admin/events');
	const row = page
		.locator('.entity-list li')
		.filter({ has: page.getByText(eventName, { exact: true }) });
	await row.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Screening' }).click();
	await page.waitForURL(/\/admin\/events\/\d+\/screening/);
}

function categoryNames(page: Page) {
	return page.getByTestId('category-order-item').locator('span.font-bold').allInnerTexts();
}

test('Admin reorders Categories, re-rolls, locks and saves a Screening', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await openScreeningFromEvents(page, EVENT_NAME);
	await expect(page.getByRole('heading', { level: 1 })).toContainText(EVENT_NAME);

	const before = await categoryNames(page);
	expect(before.length).toBeGreaterThan(1);
	await page.getByRole('button', { name: `Move down: ${before[0]}` }).click();
	const reordered = await categoryNames(page);
	expect(reordered[1]).toBe(before[0]);

	const seedBefore = await page.getByTestId('seed').innerText();
	await page.getByRole('button', { name: 'Re-roll' }).click();
	await expect(page.getByTestId('seed')).not.toHaveText(seedBefore);
	const seedAfter = await page.getByTestId('seed').innerText();

	await page.getByLabel('Still seconds').fill('20');
	await page.getByRole('button', { name: 'Lock', exact: true }).click();
	await expect(page.getByTestId('lock-status')).toHaveText('Locked');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByTestId('last-changed')).toContainText('Last changed');

	await page.reload();
	expect(await categoryNames(page)).toEqual(reordered);
	await expect(page.getByTestId('seed')).toHaveText(seedAfter);
	await expect(page.getByTestId('lock-status')).toHaveText('Locked');
	await expect(page.getByLabel('Still seconds')).toHaveValue('20');
	await expect(page.getByTestId('plan-entry').first()).toBeVisible();

	await page.getByRole('button', { name: 'Unlock' }).click();
	await page.getByLabel('Still seconds').fill('15');
	await page.getByRole('button', { name: 'Save' }).click();
	await page.reload();
	await expect(page.getByTestId('lock-status')).toHaveText('Unlocked');
});

test('Duplicate copies the Screening timings and nothing else', async ({ page }) => {
	test.setTimeout(60_000);
	await loginAs(page, 'john.doe@example.com');
	await openScreeningFromEvents(page, 'Debug Derby');
	await page.getByLabel('Category card seconds').fill('7');
	await page.getByLabel('Entry card seconds').fill('8');
	await page.getByLabel('Still seconds').fill('9');
	await page.getByRole('button', { name: 'Lock', exact: true }).click();
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByTestId('last-changed')).toContainText('Last changed');

	await page.goto('/admin/events');
	const sourceRow = page
		.locator('.entity-list li')
		.filter({ has: page.getByText('Debug Derby', { exact: true }) });
	await sourceRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Duplicate' }).click();
	await page.waitForURL(/\/admin\/events\/create\?from=\d+/);
	const duplicateName = 'Screening Duplicate Event';
	await page.locator('input[name="name"]').fill(duplicateName);
	await page.getByRole('button', { name: 'Create Event' }).click();
	await page.waitForURL('/admin/events');

	await openScreeningFromEvents(page, duplicateName);
	await expect(page.getByLabel('Category card seconds')).toHaveValue('7');
	await expect(page.getByLabel('Entry card seconds')).toHaveValue('8');
	await expect(page.getByLabel('Still seconds')).toHaveValue('9');
	await expect(page.getByTestId('lock-status')).toHaveText('Unlocked');

	await openScreeningFromEvents(page, 'Debug Derby');
	await page.getByRole('button', { name: 'Unlock' }).click();
	await page.getByRole('button', { name: 'Save' }).click();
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
