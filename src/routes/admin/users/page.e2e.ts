import { test, expect } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { loginAs } from '../../_e2e/login';
import { closeIssueDialog, expectOptionAbsent, expectOptionVisible } from '../tickets/_e2e/helpers';

test('Admin should be able to manage users', async ({ page }) => {
	// Should not be able to access admin users page without authentication
	const response = await page.goto('/admin/users');
	await expect(response?.status()).toBe(StatusCodes.UNAUTHORIZED);

	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/users');
	const entityListLocator = page.locator('.entity-list');

	// Sorting by name
	await page.goto('/admin/users?sortBy=username_asc');
	await expect(entityListLocator.locator('li').first()).toContainText('alice_smith');
	await page.goto('/admin/users?sortBy=username_desc');
	await expect(entityListLocator.locator('li').first()).toContainText('wilma_flintstone');

	// Show tickets. Use barney: alice's Mesozoic Ticket is revoked by a parallel tickets test.
	const listItemLocator = entityListLocator.locator('li', { hasText: 'barney_rubble' });
	const listItemActionsLocator = listItemLocator.getByRole('button').nth(1);
	await listItemActionsLocator.click();
	await page.getByRole('menuitem', { name: 'Show tickets' }).click();
	await page.waitForURL('/admin/tickets?username=barney_rubble');

	// Issue ticket (pre-selects the row user; Events they hold are not offered)
	await page.goto('/admin/users');
	await listItemActionsLocator.click();
	await page.getByRole('menuitem', { name: 'Issue ticket' }).click();
	const issueDialog = page.getByRole('dialog', { name: 'Issue ticket' });
	await expect(issueDialog).toBeVisible();
	const userCombobox = issueDialog.locator('.combobox input');
	await expect(userCombobox).toHaveValue(/barney_rubble/);
	await expect(userCombobox).toBeDisabled();
	await issueDialog.getByLabel('Select an event').click();
	await expectOptionAbsent(page, 'Mesozoic Masterpieces');
	await expectOptionVisible(page, 'Fossil Finds');
	await page.keyboard.press('Escape');
	await closeIssueDialog(page);

	// Mutate barney only — alice/wilma are shared login fixtures under parallel workers.
	await page.goto('/admin/users');
	const barneyRow = entityListLocator.locator('li', { hasText: 'barney_rubble' });
	const barneyActions = barneyRow.getByRole('button').nth(1);
	const barneyStatus = barneyRow.locator('div').filter({ hasText: 'Status' });
	const barneyRole = barneyRow.locator('div').filter({ hasText: 'Role' });

	await expect(barneyStatus).toContainText('active');
	await barneyActions.click();
	await page.getByRole('menuitem', { name: 'Ban user' }).click();
	await expect(barneyStatus).toContainText('banned');
	await barneyActions.click();
	await page.getByRole('menuitem', { name: 'Unban user' }).click();
	await expect(barneyStatus).toContainText('active');

	// TODO Add a test to verify that an admin cannot toggle their own admin status
	await expect(barneyRole).toContainText('user');
	await barneyActions.click();
	await page.getByRole('menuitem', { name: 'Toggle admin' }).click();
	await expect(barneyRole).toContainText('admin');
	await barneyActions.click();
	await page.getByRole('menuitem', { name: 'Toggle admin' }).click();
	await expect(barneyRole).toContainText('user');
});
