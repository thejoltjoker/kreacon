import { expect, type Page } from '@playwright/test';

function optionLocator(page: Page, name: string | RegExp) {
	return typeof name === 'string'
		? page.getByRole('option', { name, exact: true })
		: page.getByRole('option', { name });
}

export async function openTicketRowMenu(page: Page, username: string) {
	const row = page.locator('.entity-list li', { hasText: username }).first();
	await row.getByRole('button').nth(1).click();
	return row;
}

async function ticketRowsMatchEvent(page: Page, eventName: string) {
	const rows = page.locator('.entity-list li');
	const count = await rows.count();
	if (count === 0) return false;
	const texts = await rows.allInnerTexts();
	return texts.every((text) => text.includes(eventName));
}

export async function filterByEvent(page: Page, eventName: string) {
	if (
		/[?&]event=\d+/.test(new URL(page.url()).search) &&
		(await ticketRowsMatchEvent(page, eventName))
	) {
		return;
	}

	const clearFilter = page.getByRole('button', { name: 'Clear event filter' });
	if (await clearFilter.isVisible()) {
		await clearFilter.click();
		await expect(page).not.toHaveURL(/[?&]event=/);
	}

	await page.getByLabel('Filter by event').click();
	await optionLocator(page, eventName).click();
	await expect(page).toHaveURL(/[?&]event=\d+/);
	await expect.poll(() => ticketRowsMatchEvent(page, eventName)).toBe(true);
}

export async function filterByStatus(page: Page, statusLabel: string) {
	await page.getByLabel('Filter by status').click();
	await optionLocator(page, statusLabel).click();
}

export async function expectRowStatus(page: Page, username: string, status: string) {
	const row = page.locator('.entity-list li', { hasText: username }).first();
	// TicketStatusField renders lodash capitalize(); match case-insensitively.
	await expect(row.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		new RegExp(status, 'i'),
		{ timeout: 15_000 }
	);
	return row;
}

export async function revokeTicket(page: Page, username: string) {
	const row = await openTicketRowMenu(page, username);
	await page.getByRole('menuitem', { name: 'Revoke' }).click();
	const dialog = page.getByLabel('Revoke ticket');
	await expect(dialog).toBeVisible();
	const revokeResponse = page.waitForResponse(
		(response) =>
			response.url().includes('/admin/tickets/') &&
			response.request().method() === 'PATCH' &&
			response.ok()
	);
	await dialog.getByRole('button', { name: 'Revoke', exact: true }).click();
	await revokeResponse;
	return row;
}

export async function restoreTicket(page: Page, username: string) {
	await openTicketRowMenu(page, username);
	const restoreResponse = page.waitForResponse(
		(response) =>
			response.url().includes('/admin/tickets/') &&
			response.request().method() === 'PATCH' &&
			response.ok()
	);
	await page.getByRole('menuitem', { name: 'Restore' }).click();
	await restoreResponse;
}

export async function selectIssueOption(page: Page, optionName: string | RegExp) {
	const option = optionLocator(page, optionName);
	await option.waitFor({ state: 'attached' });
	await option.click();
}

export async function closeIssueDialog(page: Page) {
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.locator('button[data-dialog-close]')
		.last()
		.click();
}

export async function issueTicketTo(page: Page, opts: { event: string; user: RegExp | string }) {
	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await page.getByLabel('Select an event').click();
	await selectIssueOption(page, opts.event);
	await page.getByLabel('Select a user').click();
	await selectIssueOption(page, opts.user);
	await page.getByRole('button', { name: 'Issue', exact: true }).click();
}

export async function expectOptionAbsent(page: Page, name: string | RegExp) {
	await expect(optionLocator(page, name)).toHaveCount(0);
}

export async function expectOptionVisible(page: Page, name: string | RegExp) {
	await expect(optionLocator(page, name)).toBeVisible();
}
