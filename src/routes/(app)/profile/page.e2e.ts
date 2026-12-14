import { test, expect } from '@playwright/test';

test('User should be able to update their information', async ({ page }) => {
	// Should redirect to login page if not authenticated
	await page.goto('/profile');
	await page.waitForURL('/login');

	// Login and access profile page
	await page.goto('/login');
	await page.locator('input[name="email"]').fill('wilma.flintstone@example.com');
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForURL('/profile');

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
	await page.goto('/login');
	await page.locator('input[name="email"]').fill('wilma.flintstone@example.com');
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForURL('/profile');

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
		await expect(ticketsHeading).toBeVisible();
		await expect(page.getByText('Debug Derby')).toBeVisible();
	}

	await page.context().clearCookies();
	await page.goto('/login');
	await page.locator('input[name="email"]').fill('john.doe@example.com');
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForURL('/profile');

	await page.goto('/admin/tickets?username=wilma_flintstone');
	const wilmaRow = page.locator('.entity-list li', { hasText: 'wilma_flintstone' }).first();
	const statusCell = wilmaRow.locator('div').filter({ hasText: 'Status' }).first();
	if ((await statusCell.textContent())?.includes('active')) {
		await wilmaRow.getByRole('button').nth(1).click();
		await page.getByRole('menuitem', { name: 'Revoke' }).click();
		await page.getByRole('button', { name: 'Revoke', exact: true }).click();
	}
	await expect(statusCell).toContainText('revoked');

	await page.context().clearCookies();
	await page.goto('/login');
	await page.locator('input[name="email"]').fill('wilma.flintstone@example.com');
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForURL('/profile');

	await page.getByRole('button', { name: 'Add ticket' }).click();
	const readdDialog = page.getByRole('dialog', { name: 'Add ticket' });
	await readdDialog.getByPlaceholder('Ticket number').fill(crypto.randomUUID());
	await readdDialog.getByRole('button', { name: 'Add ticket' }).click();
	await expect(readdDialog.getByText('Your ticket for this event was revoked.')).toBeVisible({
		timeout: 15000
	});
});
