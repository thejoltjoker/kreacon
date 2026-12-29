import { expect, test } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { loginAs } from '../../../../../_e2e/login';

const EVENT_NAME = 'Mesozoic Masterpieces';

async function openPlayer(page: import('@playwright/test').Page) {
	await page.goto('/admin/events');
	const row = page
		.locator('.entity-list li')
		.filter({ has: page.getByText(EVENT_NAME, { exact: true }) });
	await row.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Screening' }).click();
	await page.waitForURL(/\/admin\/events\/\d+\/screening/);
	const url = page.getByTestId('open-player');
	await expect(url).toBeVisible();
	await url.click();
	await page.waitForURL(/\/screening\/player/);
}

test('Admin starts the player and the first Category card appears', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await openPlayer(page);
	await expect(page.getByText('Get ready to vote')).toBeVisible();

	await page.getByRole('button', { name: 'Start' }).click();
	await expect(page.getByText('Get ready to vote')).toBeHidden();
	await expect(page.getByText('Kreacon', { exact: true }).first()).toBeVisible();

	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('Non-Admins get 403 on the player', async ({ page }) => {
	await loginAs(page, 'alice.smith@example.com');
	const response = await page.goto('/admin/events/1/screening/player');
	expect(response?.status()).toBe(StatusCodes.FORBIDDEN);
});
