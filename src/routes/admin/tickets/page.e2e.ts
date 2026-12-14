import { test, expect, type Page } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';

async function loginAs(page: Page, email: string) {
	await page.goto('/login');
	await page.locator('input[name="email"]').fill(email);
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForURL('/profile');
}

async function openTicketRowMenu(page: Page, username: string) {
	const row = page.locator('.entity-list li', { hasText: username }).first();
	await row.getByRole('button').nth(1).click();
	return row;
}

test('Admin can revoke and restore Tickets; hard delete is gone', async ({ page }) => {
	const response = await page.goto('/admin/tickets');
	await expect(response?.status()).toBe(StatusCodes.UNAUTHORIZED);

	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets');

	const entityList = page.locator('.entity-list');
	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Mesozoic Masterpieces' }).click();
	await expect(page.locator('.pagination')).toContainText('Showing 1-2 of 2');

	const johnRow = await openTicketRowMenu(page, 'john_doe');
	await expect(page.getByRole('menuitem', { name: 'Delete' })).toHaveCount(0);
	await page.getByRole('menuitem', { name: 'Revoke' }).click();
	await expect(page.getByLabel('Revoke ticket')).toBeVisible();
	await page.getByRole('button', { name: 'Revoke', exact: true }).click();

	await expect(johnRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		'revoked'
	);
	await expect(johnRow.locator('div').filter({ hasText: 'Revoked By' })).toContainText('john_doe');
	await expect(johnRow.locator('div').filter({ hasText: 'Revoked At' })).not.toContainText('null');

	await page.getByLabel('Filter by status').click();
	await page.getByRole('option', { name: 'Revoked' }).click();
	await expect(page.locator('.pagination')).toContainText('Showing 1-1 of 1');
	await expect(entityList.locator('li')).toHaveCount(1);
	await expect(entityList.locator('li')).toContainText('john_doe');

	await openTicketRowMenu(page, 'john_doe');
	await page.getByRole('menuitem', { name: 'Restore' }).click();
	// Restored Ticket leaves the revoked filter view
	await expect(page.locator('.pagination')).toContainText('of 0');

	await page.getByLabel('Filter by status').click();
	await page.getByRole('option', { name: 'All' }).click();
	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Mesozoic Masterpieces' }).click();
	const restoredRow = page.locator('.entity-list li', { hasText: 'john_doe' }).first();
	await expect(restoredRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		'active'
	);

	// Username filter still works
	await page.goto('/admin/tickets?username=alice_smith');
	await expect(entityList.locator('li').first()).toContainText('alice_smith');
	await expect(page.locator('.pagination')).toContainText('of 2');
});
test('Revoking one User leaves another User with the same code unaffected', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets');

	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Mesozoic Masterpieces' }).click();
	await expect(page.locator('.pagination')).toContainText('Showing 1-2 of 2');

	await openTicketRowMenu(page, 'john_doe');
	await page.getByRole('menuitem', { name: 'Revoke' }).click();
	await page.getByRole('button', { name: 'Revoke', exact: true }).click();

	const aliceRow = page.locator('.entity-list li', { hasText: 'alice_smith' }).first();
	await expect(aliceRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		'active'
	);

	// Restore so other e2e files keep a usable seeded ticket
	await openTicketRowMenu(page, 'john_doe');
	await page.getByRole('menuitem', { name: 'Restore' }).click();
	await expect(page.locator('.entity-list li', { hasText: 'john_doe' }).first()).toContainText(
		'active'
	);
});

test('Non-admin cannot revoke Tickets', async ({ page, request }) => {
	await loginAs(page, 'alice.smith@example.com');
	const cookies = await page.context().cookies();
	const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');

	const ticketsPage = await page.goto('/admin/tickets');
	expect(ticketsPage?.status()).toBe(StatusCodes.FORBIDDEN);

	// Pick any ticket id from a privileged session is unnecessary; invalid uuid still should 403 first
	const response = await request.patch('/admin/tickets/00000000-0000-0000-0000-000000000001', {
		headers: {
			Cookie: cookieHeader,
			'Content-Type': 'application/json'
		},
		data: { status: 'revoked' }
	});
	expect(response.status()).toBe(StatusCodes.FORBIDDEN);
});

test('Revoked Ticket holder cannot submit Entries for that Event', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets?username=alice_smith');
	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Debug Derby' }).click();
	const aliceRow = await openTicketRowMenu(page, 'alice_smith');
	await page.getByRole('menuitem', { name: 'Revoke' }).click();
	await page.getByRole('button', { name: 'Revoke', exact: true }).click();
	await expect(aliceRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		'revoked'
	);

	await page.context().clearCookies();
	await loginAs(page, 'alice.smith@example.com');
	await page.goto('/entries/create');
	await page.getByLabel('Event').click();
	await expect(page.getByRole('option', { name: 'Debug Derby' })).toHaveCount(0);

	await page.context().clearCookies();
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets?username=alice_smith');
	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Debug Derby' }).click();
	await openTicketRowMenu(page, 'alice_smith');
	await page.getByRole('menuitem', { name: 'Restore' }).click();
	await expect(page.locator('.entity-list li', { hasText: 'alice_smith' }).first()).toContainText(
		'active'
	);

	await page.context().clearCookies();
	await loginAs(page, 'alice.smith@example.com');
	await page.goto('/entries/create');
	await page.getByLabel('Event').click();
	await expect(page.getByRole('option', { name: 'Debug Derby' })).toBeVisible();
});
