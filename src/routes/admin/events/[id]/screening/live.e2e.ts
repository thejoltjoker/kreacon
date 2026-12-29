import { expect, test } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import { loginAs } from '../../../../_e2e/login';

const EVENT_ID = 1;
const SLUG = 'mesozoic-masterpieces';
const postUrl = `/admin/events/${EVENT_ID}/screening/live`;
const stateUrl = `/events/${SLUG}/live/state`;

test('Admin posts an on-air state and anyone reads it from the JSON and the stream', async ({
	page,
	browser
}) => {
	await loginAs(page, 'john.doe@example.com');
	const posted = await page.request.post(postUrl, { data: { kind: 'entry', entryId: 'abc' } });
	expect(posted.status()).toBe(StatusCodes.OK);

	const anonymous = await browser.newContext();
	const read = await anonymous.request.get(stateUrl);
	expect(await read.json()).toEqual({ kind: 'entry', entryId: 'abc' });

	const anonymousPage = await anonymous.newPage();
	await anonymousPage.goto('/');
	const first = await anonymousPage.evaluate(async (url) => {
		const response = await fetch(url);
		const reader = response.body!.getReader();
		const { value } = await reader.read();
		await reader.cancel();
		return {
			type: response.headers.get('content-type'),
			chunk: new TextDecoder().decode(value)
		};
	}, `/events/${SLUG}/live/stream`);
	expect(first.type).toBe('text/event-stream');
	expect(first.chunk).toBe('data: {"kind":"entry","entryId":"abc"}\n\n');
	await anonymous.close();

	await page.request.post(postUrl, { data: { kind: 'off' } });
	const after = await page.request.get(stateUrl);
	expect(await after.json()).toEqual({ kind: 'off' });
});

test('Only Admins can post a state', async ({ page, browser }) => {
	const anonymous = await browser.newContext();
	const rejected = await anonymous.request.post(postUrl, { data: { kind: 'outro' } });
	expect(rejected.status()).toBe(StatusCodes.UNAUTHORIZED);
	await anonymous.close();

	await loginAs(page, 'alice.smith@example.com');
	const forbidden = await page.request.post(postUrl, { data: { kind: 'outro' } });
	expect(forbidden.status()).toBe(StatusCodes.FORBIDDEN);
});

test('The player reports only once Rehearsal is switched off', async ({ page }) => {
	await loginAs(page, 'john.doe@example.com');
	await page.goto(`/admin/events/${EVENT_ID}/screening/player`);
	await expect(page.getByTestId('rehearsal-switch')).toHaveAttribute('aria-checked', 'true');
	await page.waitForTimeout(500);
	expect(await (await page.request.get(stateUrl)).json()).toEqual({ kind: 'off' });

	await page.getByTestId('rehearsal-switch').click();
	await expect
		.poll(async () => (await page.request.get(stateUrl)).json())
		.toEqual({ kind: 'pre-show' });

	await page.goto('/profile');
	await expect.poll(async () => (await page.request.get(stateUrl)).json()).toEqual({ kind: 'off' });
});
