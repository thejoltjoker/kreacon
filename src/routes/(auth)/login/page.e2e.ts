import { expect, test, type Page } from '@playwright/test';

test('Login should redirect to profile', async ({ page }) => {
	await page.goto('/login');
	await page.locator('input[name="email"]').click();
	await page.locator('input[name="email"]').fill('john.doe@example.com');
	await page.locator('input[name="password"]').click();
	await page.locator('input[name="password"]').fill('password');
	await page.locator('.login-button').click();
	await page.waitForURL('/profile');
});
test('Should show message if login fails', async ({ page }) => {
	await page.goto('/login');
	await page.locator('input[name="email"]').click();
	await page.locator('input[name="email"]').fill('john.doe@example.com');
	await page.locator('input[name="password"]').click();
	await page.locator('input[name="password"]').fill('no-password');
	await page.locator('.login-button').click();
	await page.waitForURL('/login');
	await expect(page.locator('.message')).toHaveText('Incorrect email or password');
});

async function watchFillableOutgoingFields(page: Page) {
	await page.evaluate(() => {
		const hits: Array<
			Array<{ name: string | null; type: string | null; placeholder: string | null }>
		> = [];
		const sample = () => {
			const loginForm = document.querySelector('form[action="/login?/login"]');
			if (!loginForm) return;
			const outgoing = [...document.querySelectorAll('input, textarea, select')]
				.filter((field) => !loginForm.contains(field))
				.map((field) => ({
					name: field.getAttribute('name'),
					type: field.getAttribute('type'),
					placeholder: field.getAttribute('placeholder')
				}));
			if (outgoing.length) hits.push(outgoing);
		};
		const observer = new MutationObserver(sample);
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true,
			attributes: true
		});
		const interval = window.setInterval(sample, 16);
		(
			window as Window & {
				__outgoingFillableHits?: typeof hits;
				__stopOutgoingFillableWatch?: () => void;
			}
		).__outgoingFillableHits = hits;
		(
			window as Window & {
				__stopOutgoingFillableWatch?: () => void;
			}
		).__stopOutgoingFillableWatch = () => {
			observer.disconnect();
			window.clearInterval(interval);
		};
		sample();
	});
}

async function expectNoFillableOutgoingFields(
	page: Page,
	startPath: string,
	loginLinkName: string
) {
	await page.goto(startPath);
	await watchFillableOutgoingFields(page);
	await page.getByRole('navigation').getByRole('link', { name: loginLinkName }).click();
	await expect(page.locator('form[action="/login?/login"] input[name="email"]')).toBeVisible();
	await expect(page.locator('input[name="password"]')).toBeVisible();
	await page.waitForTimeout(400);
	const hits = await page.evaluate(() => {
		const watched = window as Window & {
			__outgoingFillableHits?: unknown[];
			__stopOutgoingFillableWatch?: () => void;
		};
		watched.__stopOutgoingFillableWatch?.();
		return watched.__outgoingFillableHits ?? [];
	});
	expect(hits).toEqual([]);
}

test('Client navigation from home to login leaves no fillable fields from the previous page', async ({
	page
}) => {
	await expectNoFillableOutgoingFields(page, '/', 'Log in');
});

test('Client navigation from verify-email to login leaves no fillable fields from the previous page', async ({
	page
}) => {
	await expectNoFillableOutgoingFields(page, '/verify-email', 'Log in');
});
