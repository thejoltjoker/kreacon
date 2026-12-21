import type { Page } from '@playwright/test';

export const READ_ONLY_PARALLEL_LOGIN_EMAILS = [
	'alice.smith@example.com',
	'wilma.flintstone@example.com',
	'john.doe@example.com'
] as const;

export async function loginAs(page: Page, email: string) {
	await page.goto('/login');
	await page.locator('input[name="email"]').fill(email);
	await page.locator('input[name="password"]').fill('password');
	await page.keyboard.press('Enter');
	await page.waitForURL('/profile');
}
