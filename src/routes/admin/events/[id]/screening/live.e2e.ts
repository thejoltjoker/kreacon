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

test('A Reaction POST appears on the Admin stream only while its Entry is on air', async ({
	page,
	browser
}) => {
	await loginAs(page, 'john.doe@example.com');
	const entry = await page.request.get(`/events/${SLUG}`);
	expect(entry.ok()).toBe(true);
	const entryId = (await page.request.get('/entries').then((r) => r.text())).match(
		/\/entries\/([\w-]+)/
	)?.[1];
	expect(entryId).toBeTruthy();

	const reactUrl = `/events/${SLUG}/live/react`;
	await page.request.post(postUrl, { data: { kind: 'entry', entryId } });
	await page.goto('/');
	const received = page.evaluate(async (url) => {
		const response = await fetch(url);
		const reader = response.body!.getReader();
		const decoder = new TextDecoder();
		let text = '';
		for (;;) {
			const { value } = await reader.read();
			text += decoder.decode(value);
			if (text.includes('"value"')) break;
		}
		await reader.cancel();
		return text;
	}, `/admin/events/${EVENT_ID}/screening/reactions`);

	await expect
		.poll(async () => {
			const response = await page.request.post(reactUrl, { data: { entryId, value: '🔥' } });
			return (await response.json()).forwarded;
		})
		.toBe(true);
	expect(await received).toContain('{"entryId":"' + entryId + '","value":"🔥"}');

	await page.request.post(postUrl, { data: { kind: 'off' } });
	const off = await page.request.post(reactUrl, { data: { entryId, value: '🔥' } });
	expect(await off.json()).toMatchObject({ ok: true, forwarded: false, saved: false });

	const anonymous = await browser.newContext();
	const rejected = await anonymous.request.post(reactUrl, { data: { entryId, value: '🔥' } });
	expect(rejected.status()).toBe(StatusCodes.UNAUTHORIZED);
	const noStream = await anonymous.request.get(`/admin/events/${EVENT_ID}/screening/reactions`);
	expect(noStream.status()).toBe(StatusCodes.UNAUTHORIZED);
	await anonymous.close();
});
