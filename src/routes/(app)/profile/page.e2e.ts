import { test, expect } from '@playwright/test';
import { createDisposableUser, deleteDisposableUser } from '../../_e2e/disposableUser';
import { loginAs } from '../../_e2e/login';
import { selectIssueOption } from '../../admin/tickets/_e2e/helpers';

test('User should be able to update their information', async ({ page }) => {
	// Should redirect to login page if not authenticated
	await page.goto('/profile');
	await page.waitForURL('/login');

	await loginAs(page, 'wilma.flintstone@example.com');

	const generalSection = page.locator('section', { hasText: 'General' });
	// Should show the current username
	await expect(generalSection.locator('input[name="username"]')).toBeVisible();
	await expect(generalSection.locator('input[name="username"]')).toHaveValue('wilma_flintstone');

	// Should show the edit button and change to cancel when editing
	const editButton = generalSection.getByRole('button', { name: 'Edit' });
	await editButton.click();
	await expect(generalSection.locator('form')).toContainText('Cancel');

	// Should update the username
	await expect(generalSection.locator('input[name="username"]')).toHaveValue('wilma_flintstone');
	await expect(generalSection.locator('form')).toContainText('Cancel');
	await generalSection.locator('input[name="username"]').fill('jane_doe');
	await generalSection.getByRole('button', { name: 'Update' }).click();
	await expect(generalSection.locator('input[name="username"]')).toHaveValue('jane_doe');
	await expect(generalSection.locator('form')).toContainText('Edit');
	await expect(generalSection.getByText('Profile updated successfully!')).toBeVisible();
	await generalSection.getByRole('button', { name: 'Edit' }).click();
	await expect(generalSection.locator('input[name="username"]')).toHaveValue('jane_doe');
	await generalSection.locator('input[name="username"]').fill('alice_smith');
	await generalSection.getByRole('button', { name: 'Update' }).click();
	await expect(generalSection.getByText('Username unavailable.')).toBeVisible();
	await expect(generalSection.locator('form')).toContainText('Cancel');
	await expect(generalSection.getByRole('button', { name: 'Update' })).toBeVisible();

	// Change username back to wilma_flintstone
	await generalSection.locator('input[name="username"]').fill('wilma_flintstone');
	await generalSection.getByRole('button', { name: 'Update' }).click();
	await expect(generalSection.locator('input[name="username"]')).toHaveValue('wilma_flintstone');
	await expect(generalSection.locator('form')).toContainText('Edit');
	await expect(generalSection.getByText('Profile updated successfully!')).toBeVisible();

	// TODO Update email
});

test('User sees a revoked error when re-adding a Ticket for a revoked Event', async ({ page }) => {
	test.setTimeout(60_000);
	await loginAs(page, 'wilma.flintstone@example.com');

	const ticketsHeading = page.getByRole('heading', { name: 'Tickets', exact: true });
	const addTicketButton = page.getByRole('button', { name: 'Add ticket' });

	// Ensure wilma holds a Debug Derby Ticket (UUID validates to that Event)
	if (!(await page.getByText('Debug Derby').isVisible())) {
		await addTicketButton.click();
		const addDialog = page.getByRole('dialog', { name: 'Add ticket' });
		await addDialog.getByPlaceholder('Ticket number').fill(crypto.randomUUID());
		await addDialog.getByRole('button', { name: 'Add ticket' }).click();
		await expect(addDialog.getByText('Ticket added successfully!')).toBeVisible({
			timeout: 15000
		});
		await addDialog.locator('button[type="button"]', { hasText: 'Close' }).click();
		await expect(addDialog).toBeHidden();
		await expect(ticketsHeading).toBeVisible();
		await expect(page.getByText('Debug Derby')).toBeVisible();
	}

	await page.context().clearCookies();
	await loginAs(page, 'john.doe@example.com');

	await page.goto('/admin/tickets?username=wilma_flintstone');
	const wilmaRow = page.locator('.entity-list li', { hasText: 'wilma_flintstone' }).first();
	const statusCell = wilmaRow.locator('div').filter({ hasText: 'Status' }).first();
	if ((await statusCell.textContent())?.toLowerCase().includes('active')) {
		await wilmaRow.getByRole('button').nth(1).click();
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
	}
	await expect(statusCell).toContainText(/revoked/i, { timeout: 15_000 });

	await page.context().clearCookies();
	await loginAs(page, 'wilma.flintstone@example.com');

	await page.getByRole('button', { name: 'Add ticket' }).click();
	const readdDialog = page.getByRole('dialog', { name: 'Add ticket' });
	await readdDialog.getByPlaceholder('Ticket number').fill(crypto.randomUUID());
	await readdDialog.getByRole('button', { name: 'Add ticket' }).click();
	// DumbInput runs field errors through $t(toSnakeCase(...)) → en.json copy.
	await expect(readdDialog.getByText('Your Ticket for this Event was revoked')).toBeVisible({
		timeout: 15000
	});
});

test('Profile Tickets section does not say no ticket is needed for Events with Ticket required off', async ({
	page
}) => {
	await loginAs(page, 'wilma.flintstone@example.com');
	await expect(page.getByRole('heading', { name: 'Tickets', exact: true })).toBeVisible();
	await expect(page.getByText('No ticket needed for')).toHaveCount(0);
});

const UPGRADER_EMAIL = 'profile.upgrader@example.com';
const UPGRADER_USERNAME = 'profile_upgrader';

test.describe('Issued Ticket upgrade', () => {
	test.beforeAll(() => createDisposableUser(UPGRADER_EMAIL, UPGRADER_USERNAME));
	test.afterAll(() => deleteDisposableUser(UPGRADER_EMAIL));

	test('User upgrades an Issued Ticket by adding a booking code', async ({ page }) => {
		test.setTimeout(60_000);
		await loginAs(page, 'john.doe@example.com');
		await page.goto('/admin/tickets');
		await page.getByRole('button', { name: 'Issue ticket' }).click();
		await page.getByLabel('Select an event').click();
		await selectIssueOption(page, 'Debug Derby');
		await page.getByLabel('Select a user').click();
		await selectIssueOption(page, /profile_upgrader/);
		await page.getByRole('button', { name: 'Issue', exact: true }).click();
		await expect(
			page.locator('.entity-list li', { hasText: UPGRADER_USERNAME }).first()
		).toBeVisible({ timeout: 15_000 });

		await page.context().clearCookies();
		await loginAs(page, UPGRADER_EMAIL);
		await expect(page.getByText('Debug Derby')).toBeVisible();

		await page.getByRole('button', { name: 'Add ticket' }).click();
		const addDialog = page.getByRole('dialog', { name: 'Add ticket' });
		await addDialog.getByPlaceholder('Ticket number').fill(crypto.randomUUID());
		await addDialog.getByRole('button', { name: 'Add ticket' }).click();
		await expect(addDialog.getByText('Ticket added successfully!')).toBeVisible({ timeout: 15000 });
		await addDialog.locator('button[type="button"]', { hasText: 'Close' }).click();
		await expect(addDialog).toBeHidden();

		// A second booking code is refused: the Ticket is now a booking.
		await page.getByRole('button', { name: 'Add ticket' }).click();
		const again = page.getByRole('dialog', { name: 'Add ticket' });
		await again.getByPlaceholder('Ticket number').fill(crypto.randomUUID());
		await again.getByRole('button', { name: 'Add ticket' }).click();
		await expect(again.getByText("You've already added a ticket for this event.")).toBeVisible({
			timeout: 15000
		});
	});
});
