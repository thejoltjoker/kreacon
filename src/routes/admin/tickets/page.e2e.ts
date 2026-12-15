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

async function selectIssueOption(page: Page, optionName: string | RegExp) {
	const option = page.getByRole('option', { name: optionName });
	await option.waitFor({ state: 'attached' });
	await option.click();
}

test('Admin can issue a Ticket; restored rows stay unique; eligibility is enforced', async ({
	page,
	browser
}) => {
	test.setTimeout(60_000);
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets');

	// Active holders for the chosen Event are not offered
	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await expect(page.getByRole('dialog', { name: 'Issue ticket' })).toBeVisible();
	await page.getByLabel('Select an event').click();
	await selectIssueOption(page, 'Debug Derby');
	await page.getByLabel('Select a user').click();
	await expect(page.getByRole('option', { name: /john_doe/ })).toHaveCount(0);
	await expect(page.getByRole('option', { name: /alice_smith/ })).toHaveCount(0);
	await expect(page.getByRole('option', { name: /wilma_flintstone/ })).toBeVisible();
	await page.keyboard.press('Escape');
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.locator('button[data-dialog-close]')
		.last()
		.click();

	// Events the chosen User already holds are not offered; all-held → empty state
	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await expect(page.getByRole('dialog', { name: 'Issue ticket' })).toBeVisible();
	await page.getByLabel('Select a user').click();
	await selectIssueOption(page, /alice_smith/);
	await page.getByLabel('Select an event').click();
	await expect(page.getByRole('option', { name: 'Debug Derby' })).toHaveCount(0);
	await expect(page.getByRole('option', { name: 'Mesozoic Masterpieces' })).toHaveCount(0);
	await expect(page.getByRole('option', { name: 'Fossil Finds' })).toBeVisible();
	await page.keyboard.press('Escape');
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.locator('button[data-dialog-close]')
		.last()
		.click();

	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await page.getByLabel('Select a user').click();
	await selectIssueOption(page, /john_doe/);
	await expect(page.getByLabel('No eligible events')).toBeDisabled();
	await expect(
		page.getByText('This user already holds an active ticket for every event.')
	).toBeVisible();
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.locator('button[data-dialog-close]')
		.last()
		.click();

	// Banned Users are not offered
	await page.goto('/admin/users');
	const notVerifiedRow = page.locator('.entity-list li', { hasText: 'not_verified' });
	await notVerifiedRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Ban user' }).click();
	await expect(notVerifiedRow.locator('div').filter({ hasText: 'Status' })).toContainText('banned');

	await page.goto('/admin/tickets');
	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await page.getByLabel('Select an event').click();
	await selectIssueOption(page, 'Fossil Finds');
	await page.getByLabel('Select a user').click();
	await expect(page.getByRole('option', { name: /not_verified/ })).toHaveCount(0);
	await page.keyboard.press('Escape');
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.locator('button[data-dialog-close]')
		.last()
		.click();

	await page.goto('/admin/users');
	await notVerifiedRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Unban user' }).click();
	await expect(notVerifiedRow.locator('div').filter({ hasText: 'Status' })).toContainText('active');

	// Issue creates an active Ticket with a generated code
	await page.goto('/admin/tickets');
	const beforeCountText = await page.locator('.pagination').textContent();
	const beforeMatch = beforeCountText?.match(/of (\d+)/);
	const beforeTotal = Number(beforeMatch?.[1] ?? '0');

	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await page.getByLabel('Select an event').click();
	await selectIssueOption(page, 'Debug Derby');
	await page.getByLabel('Select a user').click();
	await selectIssueOption(page, /wilma_flintstone/);
	await page.getByRole('button', { name: 'Issue', exact: true }).click();
	await expect(page.getByText(/Ticket issued to wilma_flintstone/i)).toBeVisible();
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.getByRole('button', { name: 'Done' })
		.click();

	await page.goto('/admin/tickets?username=wilma_flintstone');
	await expect(page.locator('.pagination')).toContainText('Showing 1-1 of 1');
	const wilmaRow = page.locator('.entity-list li', { hasText: 'wilma_flintstone' }).first();
	await expect(wilmaRow).toContainText('Debug Derby');
	await expect(wilmaRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		'active'
	);
	const issuedCode =
		(await wilmaRow.locator('div').filter({ hasText: 'Code' }).first().textContent()) ?? '';
	expect(issuedCode).toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);

	// Issued User can submit Entries (event appears as eligible)
	const wilmaContext = await browser.newContext();
	const wilmaPage = await wilmaContext.newPage();
	await loginAs(wilmaPage, 'wilma.flintstone@example.com');
	await wilmaPage.goto('/entries/create');
	await wilmaPage.getByLabel('Event').click();
	await expect(wilmaPage.getByRole('option', { name: 'Debug Derby' })).toBeVisible();
	await wilmaContext.close();

	// Issue to a revoked holder restores the same row (no second insert)
	await page.goto('/admin/tickets');
	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Mesozoic Masterpieces' }).click();
	await expect(page.locator('.pagination')).toContainText('Showing 1-2 of 2');

	await openTicketRowMenu(page, 'john_doe');
	await page.getByRole('menuitem', { name: 'Revoke' }).click();
	await page.getByRole('button', { name: 'Revoke', exact: true }).click();

	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await page.getByLabel('Select an event').click();
	await selectIssueOption(page, 'Mesozoic Masterpieces');
	await page.getByLabel('Select a user').click();
	await expect(page.getByRole('option', { name: /john_doe/ })).toBeVisible();
	await selectIssueOption(page, /john_doe/);
	await page.getByRole('button', { name: 'Issue', exact: true }).click();
	await expect(page.getByText(/Ticket issued to john_doe/i)).toBeVisible();
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.getByRole('button', { name: 'Done' })
		.click();

	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Mesozoic Masterpieces' }).click();
	await expect(page.locator('.pagination')).toContainText('Showing 1-2 of 2');
	const restoredJohn = page.locator('.entity-list li', { hasText: 'john_doe' }).first();
	await expect(restoredJohn.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		'active'
	);

	await page.goto('/admin/tickets');
	await expect(page.locator('.pagination')).toContainText(`of ${beforeTotal + 1}`);
});

test('Non-admin cannot issue Tickets', async ({ page, request }) => {
	await loginAs(page, 'alice.smith@example.com');
	const cookies = await page.context().cookies();
	const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');

	const ticketsPage = await page.goto('/admin/tickets');
	expect(ticketsPage?.status()).toBe(StatusCodes.FORBIDDEN);

	const response = await request.post('/admin/tickets?/issue', {
		headers: {
			Cookie: cookieHeader,
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		data: 'userId=f47ac10b-58cc-4372-a567-0e02b2c3d479&eventId=1'
	});
	expect([StatusCodes.FORBIDDEN, StatusCodes.UNAUTHORIZED, StatusCodes.SEE_OTHER]).toContain(
		response.status()
	);
});

const REVOKED_MESSAGE = 'Your Ticket for this Event was revoked';
const MESOZOIC_ENTRY_ID = 'StrongCuriousGiraffe';
const MESOZOIC_ENTRY_TITLE = 'Gentle Giants';
const DEBUG_ENTRY_TITLE = 'Pterodactyl Flight';

test('Revoked holder Entries are hidden publicly, shown to owner, and restored', async ({
	page,
	browser
}) => {
	test.setTimeout(90_000);
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets?username=alice_smith');
	await page.getByLabel('Filter by event').click();
	await page.getByRole('option', { name: 'Mesozoic Masterpieces' }).click();
	await openTicketRowMenu(page, 'alice_smith');
	await expect(page.getByRole('menuitem', { name: 'Revoke' })).toBeVisible();
	await page.getByRole('menuitem', { name: 'Revoke' }).click();
	const revokeDialog = page.getByLabel('Revoke ticket');
	await expect(revokeDialog).toBeVisible();
	const revokeResponse = page.waitForResponse(
		(response) =>
			response.url().includes('/admin/tickets/') &&
			response.request().method() === 'PATCH' &&
			response.ok()
	);
	await revokeDialog.getByRole('button', { name: 'Revoke', exact: true }).click();
	await revokeResponse;
	const aliceRow = page.locator('.entity-list li', { hasText: 'alice_smith' }).first();
	await expect(aliceRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		'revoked',
		{ timeout: 15_000 }
	);

	// Public gallery: Mesozoic Entry gone; unrelated Event Entry still listed
	const anon = await browser.newContext();
	const anonPage = await anon.newPage();
	await anonPage.goto('/entries');
	await expect(anonPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toHaveCount(0);
	await expect(anonPage.getByRole('heading', { name: DEBUG_ENTRY_TITLE })).toBeVisible();

	// Direct Entry URL: hidden for others (entry payload is null; #entry-header absent)
	await anonPage.goto(`/entries/${MESOZOIC_ENTRY_ID}`);
	await expect(anonPage.locator('#entry-header')).toHaveCount(0);
	await expect(anonPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toHaveCount(0);

	// Profile list for others: Mesozoic Entry gone; Debug Derby Entry remains
	await anonPage.goto('/users/alice_smith/entries');
	await expect(anonPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toHaveCount(0);
	await expect(anonPage.getByRole('heading', { name: DEBUG_ENTRY_TITLE })).toBeVisible();
	await anon.close();

	// Owner still sees Entry with fixed message; Votes/Reactions on other Entries untouched
	const owner = await browser.newContext();
	const ownerPage = await owner.newPage();
	await loginAs(ownerPage, 'alice.smith@example.com');
	await ownerPage.goto('/entries');
	await expect(ownerPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toBeVisible();
	await expect(ownerPage.locator(`#entry-ticket-revoked-${MESOZOIC_ENTRY_ID}`)).toContainText(
		'Ticket revoked'
	);

	await ownerPage.goto(`/entries/${MESOZOIC_ENTRY_ID}`);
	await expect(ownerPage.locator('#entry-ticket-revoked')).toContainText(REVOKED_MESSAGE);
	await expect(ownerPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toBeVisible();

	await ownerPage.goto('/users/alice_smith/entries');
	await expect(ownerPage.locator(`#entry-ticket-revoked-${MESOZOIC_ENTRY_ID}`)).toContainText(
		'Ticket revoked'
	);

	// Existing reaction on an unrelated Entry is still present
	await ownerPage.goto('/entries/StrongCuriousChihuahua');
	await expect(ownerPage.locator('#entry-reactions')).toContainText('🦖');
	await owner.close();

	// Restore brings Entries back publicly
	await openTicketRowMenu(page, 'alice_smith');
	await page.getByRole('menuitem', { name: 'Restore' }).click();
	await expect(page.locator('.entity-list li', { hasText: 'alice_smith' }).first()).toContainText(
		'active'
	);

	const publicAgain = await browser.newContext();
	const publicPage = await publicAgain.newPage();
	await publicPage.goto('/entries');
	await expect(publicPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toBeVisible();
	await publicPage.goto(`/entries/${MESOZOIC_ENTRY_ID}`);
	await expect(publicPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toBeVisible();
	await expect(publicPage.locator('#entry-ticket-revoked')).toHaveCount(0);
	await publicAgain.close();
});
