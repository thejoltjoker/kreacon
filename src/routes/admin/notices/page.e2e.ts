import { expect, test, type Page } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { loginAs } from '../../_e2e/login';

const MESSAGE = 'Uploads are slow right now.';

async function clearShowingNotice(page: Page) {
	const clear = page.getByRole('button', { name: 'Clear Notice' });
	if (!(await clear.isVisible())) return;
	await clear.click();
	await expect(clear).toBeHidden();
}

test('Admin can publish and clear a Notice shown on the submit page', async ({ page }) => {
	const response = await page.goto('/admin/notices');
	expect(response?.status()).toBe(StatusCodes.UNAUTHORIZED);

	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/notices');
	await clearShowingNotice(page);

	await page.getByRole('button', { name: 'Publish Notice' }).click();
	const dialog = page.getByRole('dialog');
	await dialog.getByRole('combobox').click();
	await page.getByRole('option', { name: 'Warning' }).click();
	await dialog.getByLabel('Message').fill(MESSAGE);
	await expect(dialog.getByRole('alert')).toContainText(MESSAGE);
	await dialog.getByRole('button', { name: 'Publish Notice' }).click();
	await expect(dialog).toBeHidden();
	await expect(page.locator('.entity-list li', { hasText: MESSAGE })).toContainText('Showing');

	await page.goto('/entries/create');
	await expect(page.getByRole('alert').filter({ hasText: MESSAGE })).toBeVisible();

	await page.goto('/admin/notices');
	await clearShowingNotice(page);
	await expect(page.locator('.entity-list li', { hasText: MESSAGE })).toContainText('Ended');

	await page.goto('/entries/create');
	await expect(page.getByRole('alert').filter({ hasText: MESSAGE })).toHaveCount(0);

	await page.goto('/admin/notices');
	await page
		.locator('.entity-list li', { hasText: MESSAGE })
		.first()
		.locator('[aria-haspopup="menu"]')
		.click();
	await page.getByRole('menuitem', { name: 'Duplicate' }).click();
	await expect(page.getByRole('dialog').getByLabel('Message')).toHaveValue(MESSAGE);
});
