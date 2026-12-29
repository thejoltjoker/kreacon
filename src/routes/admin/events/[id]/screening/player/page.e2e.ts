import { expect, test } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { loginAs } from '../../../../../_e2e/login';

const EVENT_NAME = 'Mesozoic Masterpieces';

type PlayerPage = import('@playwright/test').Page;

const stage = (page: PlayerPage) => page.locator('div.fixed.inset-0.z-1000');

async function openPlayer(page: PlayerPage, { prepare = false } = {}) {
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
	if (prepare) {
		await page.getByRole('button', { name: 'Prepare', exact: true }).click();
		await expect(page.getByTestId('prepare-summary')).toHaveText('Ready', { timeout: 60_000 });
	}
	await page.getByRole('button', { name: 'Continue' }).click();
}

test('Admin starts the player and the first Category card appears', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await openPlayer(page);
	await expect(page.getByText('Get ready to vote')).toBeVisible();

	await page.getByRole('button', { name: 'Start' }).click();
	await expect(page.getByText('Get ready to vote')).toBeHidden();
	await expect(page.getByText('Kreacon', { exact: true }).first()).toBeVisible();

	await page.keyboard.press('ArrowRight');
	await expect(stage(page).getByRole('heading', { level: 1 })).toBeVisible();
});

test('Prepare downloads and verifies every file before Ready', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/events');
	const row = page
		.locator('.entity-list li')
		.filter({ has: page.getByText(EVENT_NAME, { exact: true }) });
	await row.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Screening' }).click();
	await page.waitForURL(/\/admin\/events\/\d+\/screening/);
	await page.getByTestId('open-player').click();
	await page.waitForURL(/\/screening\/player/);

	await page.getByRole('button', { name: 'Prepare', exact: true }).click();
	await expect(page.getByTestId('prepare-summary')).toHaveText('Ready', { timeout: 60_000 });
	await expect(
		page.getByTestId('prepare-list').locator('li:not([data-status="ready"])')
	).toHaveCount(0);

	const overlay = page.locator('div.fixed.inset-0.z-1000');
	await expect(overlay).not.toHaveClass(/cursor-none/);
	await page.getByRole('button', { name: 'Continue' }).click();
	await expect(page.getByText('Get ready to vote')).toBeVisible();
	await expect(overlay).toHaveClass(/cursor-none/);
});

test('Operator keys move through the plan and nothing shows on screen', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await openPlayer(page);
	await page.getByRole('button', { name: 'Start' }).click();
	await page.keyboard.press('ArrowRight');
	const heading = stage(page).getByRole('heading', { level: 1 });
	await expect(heading).toBeVisible();
	const categoryName = await heading.innerText();

	await page.keyboard.press('ArrowRight');
	await expect(heading).not.toHaveText(categoryName);

	await page.keyboard.press('ArrowLeft');
	await expect(heading).toHaveText(categoryName);

	await page.keyboard.press('Digit2');
	await expect(heading).toBeVisible();

	await page.keyboard.press('KeyB');
	await expect(page.getByTestId('blackout')).toHaveAttribute('data-blackout', 'true');
	await page.keyboard.press('Period');
	await expect(page.getByTestId('blackout')).toHaveAttribute('data-blackout', 'false');
});

test('A reload mid-show offers Resume at the Entry and Start over', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await openPlayer(page, { prepare: true });
	await page.getByRole('button', { name: 'Start' }).click();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');

	await page.reload();
	const resume = page.getByRole('button', { name: /^Resume/ });
	await expect(resume).toBeVisible();
	await expect(page.getByRole('button', { name: 'Start over' })).toBeVisible();
	await resume.click();
	await expect(page.getByText('Get ready to vote')).toBeHidden();

	await page.reload();
	await page.getByRole('button', { name: 'Start over' }).click();
	await expect(page.getByText('Get ready to vote')).toBeVisible();
});

test('Non-Admins get 403 on the player', async ({ page }) => {
	await loginAs(page, 'alice.smith@example.com');
	const response = await page.goto('/admin/events/1/screening/player');
	expect(response?.status()).toBe(StatusCodes.FORBIDDEN);
});
