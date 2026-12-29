import { test, expect } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { createDisposableUser, deleteDisposableUser } from '../../_e2e/disposableUser';
import { loginAs } from '../../_e2e/login';
import {
	closeIssueDialog,
	expectOptionAbsent,
	expectOptionVisible,
	expectRowStatus,
	filterByEvent,
	filterByStatus,
	issueTicketTo,
	openTicketRowMenu,
	restoreTicket,
	revokeTicket,
	selectIssueOption
} from './_e2e/helpers';

const ISSUE_TARGET_EMAIL = 'tickets.issue.target@example.com';
const ISSUE_TARGET_USERNAME = 'tickets_issue_target';

test.beforeAll(() => createDisposableUser(ISSUE_TARGET_EMAIL, ISSUE_TARGET_USERNAME));
test.afterAll(() => deleteDisposableUser(ISSUE_TARGET_EMAIL));

test('Admin can revoke and restore Tickets; hard delete is gone', async ({ page }) => {
	const response = await page.goto('/admin/tickets');
	await expect(response?.status()).toBe(StatusCodes.UNAUTHORIZED);

	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets');

	const entityList = page.locator('.entity-list');
	await filterByEvent(page, 'Mesozoic Masterpieces');
	await expect(page.locator('.pagination')).toContainText('Showing 1-3 of 3');

	await openTicketRowMenu(page, 'john_doe');
	await expect(page.getByRole('menuitem', { name: 'Delete' })).toHaveCount(0);
	await page.keyboard.press('Escape');
	const johnRow = await revokeTicket(page, 'john_doe');
	await expect(johnRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		/revoked/i,
		{ timeout: 15_000 }
	);

	await filterByStatus(page, 'Revoked');
	await expect(page.locator('.pagination')).toContainText('Showing 1-1 of 1');
	await expect(entityList.locator('li')).toHaveCount(1);
	await expect(entityList.locator('li')).toContainText('john_doe');

	await restoreTicket(page, 'john_doe');
	await expect(page.locator('.pagination')).toContainText('of 0');

	await filterByStatus(page, 'All');
	await filterByEvent(page, 'Mesozoic Masterpieces');
	await expectRowStatus(page, 'john_doe', 'active');

	await page.goto('/admin/tickets?username=alice_smith');
	await expect(entityList.locator('li').first()).toContainText('alice_smith');
	await expect(page.locator('.pagination')).toContainText('of 2');
});

test('Revoking one User leaves another User with the same code unaffected', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets');

	await filterByEvent(page, 'Mesozoic Masterpieces');
	await expect(page.locator('.pagination')).toContainText('Showing 1-3 of 3');

	await revokeTicket(page, 'john_doe');
	await expectRowStatus(page, 'alice_smith', 'active');

	await restoreTicket(page, 'john_doe');
	await expectRowStatus(page, 'john_doe', 'active');
});

test('Non-admin cannot revoke Tickets', async ({ page, request }) => {
	await loginAs(page, 'alice.smith@example.com');
	const cookies = await page.context().cookies();
	const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');

	const ticketsPage = await page.goto('/admin/tickets');
	expect(ticketsPage?.status()).toBe(StatusCodes.FORBIDDEN);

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
	await filterByEvent(page, 'Debug Derby');
	const aliceRow = await revokeTicket(page, 'alice_smith');
	await expect(aliceRow.locator('div').filter({ hasText: 'Status' }).first()).toContainText(
		/revoked/i,
		{ timeout: 15_000 }
	);

	await page.context().clearCookies();
	await loginAs(page, 'alice.smith@example.com');
	await page.goto('/entries/create');
	await page.getByLabel('Event').click();
	await expectOptionAbsent(page, 'Debug Derby');

	await page.context().clearCookies();
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets?username=alice_smith');
	await filterByEvent(page, 'Debug Derby');
	await restoreTicket(page, 'alice_smith');
	await expectRowStatus(page, 'alice_smith', 'active');

	await page.context().clearCookies();
	await loginAs(page, 'alice.smith@example.com');
	await page.goto('/entries/create');
	await page.getByLabel('Event').click();
	await expectOptionVisible(page, 'Debug Derby');
});

test('Admin can issue a Ticket; restored rows stay unique; eligibility is enforced', async ({
	page,
	browser
}) => {
	test.setTimeout(60_000);
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets');

	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await expect(page.getByRole('dialog', { name: 'Issue ticket' })).toBeVisible();
	await page.getByLabel('Select an event').click();
	await selectIssueOption(page, 'Debug Derby');
	await page.getByLabel('Select a user').click();
	await expectOptionAbsent(page, /john_doe/);
	await expectOptionAbsent(page, /alice_smith/);
	await expectOptionVisible(page, /tickets_issue_target/);
	await page.keyboard.press('Escape');
	await closeIssueDialog(page);

	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await expect(page.getByRole('dialog', { name: 'Issue ticket' })).toBeVisible();
	await page.getByLabel('Select a user').click();
	await selectIssueOption(page, /alice_smith/);
	await page.getByLabel('Select an event').click();
	await expectOptionAbsent(page, 'Debug Derby');
	await expectOptionAbsent(page, 'Mesozoic Masterpieces');
	await expectOptionVisible(page, 'Fossil Finds');
	await page.keyboard.press('Escape');
	await closeIssueDialog(page);

	await page.getByRole('button', { name: 'Issue ticket' }).click();
	await page.getByLabel('Select a user').click();
	await selectIssueOption(page, /john_doe/);
	// john holds every seed Event; other e2e files may leave extra Events in the shared DB.
	const noEligibleEvents = page.getByLabel('No eligible events');
	if ((await noEligibleEvents.count()) > 0) {
		await expect(noEligibleEvents).toBeDisabled();
		await expect(
			page.getByText('This user already holds an active ticket for every event.')
		).toBeVisible();
	} else {
		await page.getByLabel('Select an event').click();
		await expectOptionAbsent(page, 'Debug Derby');
		await expectOptionAbsent(page, 'Mesozoic Masterpieces');
		await expectOptionAbsent(page, 'Fossil Finds');
		await expectOptionAbsent(page, 'Beacon 2026');
		await page.keyboard.press('Escape');
	}
	await closeIssueDialog(page);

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
	await expectOptionAbsent(page, /not_verified/);
	await page.keyboard.press('Escape');
	await closeIssueDialog(page);

	await page.goto('/admin/users');
	await notVerifiedRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Unban user' }).click();
	await expect(notVerifiedRow.locator('div').filter({ hasText: 'Status' })).toContainText('active');

	await page.goto('/admin/tickets');
	const beforeCountText = await page.locator('.pagination').textContent();
	const beforeTotal = Number(beforeCountText?.match(/of (\d+)/)?.[1] ?? '0');
	const expectedTotal = beforeTotal + 1;

	await issueTicketTo(page, { event: 'Debug Derby', user: /tickets_issue_target/ });
	await expect(page.getByText(/Ticket issued to tickets_issue_target/i)).toBeVisible();
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.getByRole('button', { name: 'Done' })
		.click();

	await page.goto('/admin/tickets?username=tickets_issue_target');
	await expect(page.locator('.pagination')).toContainText('Showing 1-1 of 1');
	const targetRow = await expectRowStatus(page, ISSUE_TARGET_USERNAME, 'active');
	await expect(targetRow).toContainText('Debug Derby');
	const issuedCode =
		(await targetRow.locator('div').filter({ hasText: 'Code' }).first().textContent()) ?? '';
	expect(issuedCode).toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);

	const targetContext = await browser.newContext();
	const targetPage = await targetContext.newPage();
	await loginAs(targetPage, ISSUE_TARGET_EMAIL);
	await targetPage.goto('/entries/create');
	await targetPage.getByLabel('Event').click();
	await expect(targetPage.getByRole('option', { name: 'Debug Derby', exact: true })).toBeVisible();
	await targetContext.close();

	await page.goto('/admin/tickets');
	await filterByEvent(page, 'Mesozoic Masterpieces');
	await expect(page.locator('.pagination')).toContainText('Showing 1-3 of 3');

	await revokeTicket(page, 'john_doe');

	await issueTicketTo(page, { event: 'Mesozoic Masterpieces', user: /john_doe/ });
	await expect(page.getByText(/Ticket issued to john_doe/i)).toBeVisible();
	await page
		.getByRole('dialog', { name: 'Issue ticket' })
		.getByRole('button', { name: 'Done' })
		.click();

	await filterByEvent(page, 'Mesozoic Masterpieces');
	await expect(page.locator('.pagination')).toContainText('Showing 1-3 of 3');
	await expectRowStatus(page, 'john_doe', 'active');

	await page.goto('/admin/tickets');
	await expect(page.locator('.pagination')).toContainText(`of ${expectedTotal}`);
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
	await filterByEvent(page, 'Mesozoic Masterpieces');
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
	await expectRowStatus(page, 'alice_smith', 'revoked');

	const anon = await browser.newContext();
	const anonPage = await anon.newPage();
	await anonPage.goto('/entries');
	await expect(anonPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toHaveCount(0);
	await expect(anonPage.getByRole('heading', { name: DEBUG_ENTRY_TITLE })).toBeVisible();

	await anonPage.goto(`/entries/${MESOZOIC_ENTRY_ID}`);
	await expect(anonPage.locator('#entry-header')).toHaveCount(0);
	await expect(anonPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toHaveCount(0);

	await anonPage.goto('/users/alice_smith/entries');
	await expect(anonPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toHaveCount(0);
	await expect(anonPage.getByRole('heading', { name: DEBUG_ENTRY_TITLE })).toBeVisible();
	await anon.close();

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

	await ownerPage.goto('/entries/StrongCuriousChihuahua');
	await expect(ownerPage.locator('#entry-reactions')).toContainText('🦖');
	await owner.close();

	await restoreTicket(page, 'alice_smith');
	await expectRowStatus(page, 'alice_smith', 'active');

	const publicAgain = await browser.newContext();
	const publicPage = await publicAgain.newPage();
	await publicPage.goto('/entries');
	await expect(publicPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toBeVisible();
	await publicPage.goto(`/entries/${MESOZOIC_ENTRY_ID}`);
	await expect(publicPage.getByRole('heading', { name: MESOZOIC_ENTRY_TITLE })).toBeVisible();
	await expect(publicPage.locator('#entry-ticket-revoked')).toHaveCount(0);
	await publicAgain.close();
});

test('Admin Tickets list shows and filters by Origin', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await page.goto('/admin/tickets');
	await filterByEvent(page, 'Mesozoic Masterpieces');

	const originOf = (username: string) =>
		page
			.locator('.entity-list li', { hasText: username })
			.first()
			.locator('div')
			.filter({ hasText: 'Origin' })
			.first();

	await expect(originOf('john_doe')).toContainText('Booking');
	await expect(originOf('alice_smith')).toContainText('Issued');

	await page.getByLabel('Filter by origin').click();
	await page.getByRole('option', { name: 'Issued', exact: true }).click();
	await expect(page).toHaveURL(/[?&]origin=issue/);
	await expect(page.locator('.entity-list li')).toHaveCount(1);
	await expect(page.locator('.entity-list li')).toContainText('alice_smith');

	await page.getByLabel('Filter by origin').click();
	await page.getByRole('option', { name: 'Booking', exact: true }).click();
	await expect(page).toHaveURL(/[?&]origin=booking/);
	await expect(page.locator('.entity-list li', { hasText: 'alice_smith' })).toHaveCount(0);
	await expect(page.locator('.entity-list li', { hasText: 'john_doe' })).toHaveCount(1);
});
