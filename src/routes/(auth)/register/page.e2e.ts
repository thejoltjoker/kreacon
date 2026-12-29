import { db } from '#lib/server/db';
import { tickets, users } from '#lib/server/db/schema';
import { expect, test } from '@playwright/test';
import { eq } from 'drizzle-orm';

const EMAIL = 'test.register.noticket@example.com';
const USERNAME = 'test_register_noticket';

test.beforeAll(async () => {
	await db.delete(users).where(eq(users.email, EMAIL));
});

test.afterAll(async () => {
	await db.delete(users).where(eq(users.email, EMAIL));
});

test('A User who registers with a password has no Tickets', async ({ page }) => {
	await page.goto('/register');
	await page.getByLabel('Username').fill(USERNAME);
	await page.getByLabel('Email').fill(EMAIL);
	await page.getByLabel('Password').fill('Str0ng!Passw0rd#2026');
	await page.getByRole('button', { name: 'Register' }).click();

	// The User row is written before the verification email is sent, and e2e has no working
	// email credentials, so the redirect to /login is not reliable here.
	await expect
		.poll(async () => db.query.users.findFirst({ where: eq(users.email, EMAIL) }))
		.toBeDefined();
	const user = await db.query.users.findFirst({ where: eq(users.email, EMAIL) });
	const userTickets = await db.query.tickets.findMany({
		where: eq(tickets.userId, user!.id)
	});
	expect(userTickets).toHaveLength(0);
});
