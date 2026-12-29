import { expect, test } from '@playwright/test';

test('Event page shows "No ticket needed" when Ticket required is off', async ({ page }) => {
	await page.goto('/events/open-canvas');
	await expect(page.getByText('No ticket needed')).toBeVisible();
});

test('Event page does not show "No ticket needed" when Ticket required is on', async ({ page }) => {
	await page.goto('/events/debug-derby');
	await expect(page.getByRole('heading', { name: 'About Debug Derby' })).toBeVisible();
	await expect(page.getByText('No ticket needed')).toHaveCount(0);
});
