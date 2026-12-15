import { expect, type Page } from '@playwright/test';

export async function openTicketRowMenu(page: Page, username: string) {
	const row = page.locator('.entity-list li', { hasText: username }).first();
	await row.getByRole('button').nth(1).click();
	return row;
}

export async function filterByEvent(page: Page, eventName: string) {
	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: eventName }).click();
}

export async function filterByStatus(page: Page, statusLabel: string) {
	await page.getByLabel('Filter by status').click();
	await page.getByRole('option', { name: statusLabel }).click();
}

export async function expectRowStatus(page: Page, username: string, status: string) {
	const row = page.locator('.entity-list li', { hasText: username }).first();
	await expect(row.locator('div').filter({ hasText: 'Status' }).first()).toContainText(status);
	return row;
}

export async function revokeTicket(page: Page, username: string) {
	const row = await openTicketRowMenu(page, username);
	await page.getByRole('menuitem', { name: 'Revoke' }).click();
	await page.getByRole('button', { name: 'Revoke', exact: true }).click();
	return row;
}

export async function restoreTicket(page: Page, username: string) {
	await openTicketRowMenu(page, username);
	await page.getByRole('menuitem', { name: 'Restore' }).click();
}

export async function selectIssueOption(page: Page, optionName: string | RegExp) {
	const option = page.getByRole('option', { name: optionName });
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
	await expect(page.getByRole('option', { name })).toHaveCount(0);
}

export async function expectOptionVisible(page: Page, name: string | RegExp) {
	await expect(page.getByRole('option', { name })).toBeVisible();
}
