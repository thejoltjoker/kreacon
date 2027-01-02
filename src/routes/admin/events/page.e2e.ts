import { test, expect, type Page } from '@playwright/test';
import { StatusCodes } from 'http-status-codes';
import seededEvents from '#lib/server/db/seeds/data/events.json' with { type: 'json' };

const SEEDED_EVENT_NAMES = seededEvents.map((event) => event.name);

async function seededEventOrder(page: Page) {
	const rows = await page.locator('.entity-list li').allInnerTexts();
	return rows.flatMap((row) => SEEDED_EVENT_NAMES.filter((name) => row.includes(name)));
}

async function selectDropdownOption(page: Page, optionName: string) {
	await page.getByRole('option', { name: optionName }).waitFor({ state: 'attached' });
	await page.keyboard.type(optionName, { delay: 20 });
	await page.keyboard.press('Enter');
}

function categoryCard(page: Page, categoryName: string) {
	return page.locator('div.rounded-form').filter({
		has: page.getByRole('heading', { name: `Category: ${categoryName}` })
	});
}

async function loginAsAdminAndGoToEvents(page: Page) {
	await page.goto('/login');
	await page.locator('input[name="email"]').fill('john.doe@example.com');
	await page.locator('input[name="password"]').fill('password');
	await page.locator('.login-button').click();
	await page.waitForURL('/profile');
	await page.goto('/admin/events');
}

const EVENT_DATE_FIELD_LABELS = [
	'Submissions Open At',
	'Submissions Close At',
	'Voting Open At',
	'Voting Close At'
] as const;

type EventFormDates = Record<(typeof EVENT_DATE_FIELD_LABELS)[number], Date>;

async function readSpinbuttonNumber(locator: ReturnType<Page['getByRole']>) {
	return Number((await locator.innerText()).trim());
}

async function readEventFormDateField(page: Page, label: string): Promise<Date> {
	const month = await readSpinbuttonNumber(
		page.getByRole('spinbutton', { name: `month, ${label}` })
	);
	const day = await readSpinbuttonNumber(page.getByRole('spinbutton', { name: `day, ${label}` }));
	const year = await readSpinbuttonNumber(page.getByRole('spinbutton', { name: `year, ${label}` }));
	const hour = await readSpinbuttonNumber(page.getByRole('spinbutton', { name: `hour, ${label}` }));
	const minute = await readSpinbuttonNumber(
		page.getByRole('spinbutton', { name: `minute, ${label}` })
	);
	return new Date(year, month - 1, day, hour, minute);
}

async function readEventFormDates(page: Page): Promise<EventFormDates> {
	const dates = {} as EventFormDates;
	for (const label of EVENT_DATE_FIELD_LABELS) {
		dates[label] = await readEventFormDateField(page, label);
	}
	return dates;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function expectSameCalendarDay(actual: Date, expected: Date) {
	expect(actual.getFullYear()).toBe(expected.getFullYear());
	expect(actual.getMonth()).toBe(expected.getMonth());
	expect(actual.getDate()).toBe(expected.getDate());
}

/** Matches server defaults in createEventFormDefaults (fresh create / duplicate). */
function expectFreshCreateEventDateDefaults(dates: EventFormDates) {
	const now = Date.now();
	expect(Math.abs(dates['Submissions Open At'].getTime() - now)).toBeLessThan(5 * 60 * 1000);

	const submissionsOpen = dates['Submissions Open At'].getTime();
	expect(
		Math.abs(dates['Submissions Close At'].getTime() - submissionsOpen - 7 * ONE_DAY_MS)
	).toBeLessThan(ONE_DAY_MS);
	expect(
		Math.abs(dates['Voting Open At'].getTime() - submissionsOpen - 7 * ONE_DAY_MS)
	).toBeLessThan(ONE_DAY_MS);
	expect(
		Math.abs(dates['Voting Close At'].getTime() - submissionsOpen - 14 * ONE_DAY_MS)
	).toBeLessThan(ONE_DAY_MS);
}

function expectEventFormDatesMatch(a: EventFormDates, b: EventFormDates) {
	for (const label of EVENT_DATE_FIELD_LABELS) {
		expectSameCalendarDay(a[label], b[label]);
		expect(Math.abs(a[label].getTime() - b[label].getTime())).toBeLessThan(ONE_DAY_MS);
	}
}

test('Unauthorized access to admin pages', async ({ page }) => {
	const response = await page.goto('/admin');
	await expect(response?.status()).toBe(StatusCodes.UNAUTHORIZED);
	// TODO Login as normal user and get 403
	// TODO Login as admin and get 200
});

test('Login and view events', async ({ page }) => {
	await loginAsAdminAndGoToEvents(page);
	const eventsList = await page.locator('.entity-list');
	// List item should exist
	await expect(eventsList.locator('li').first()).toContainText('Name');
	await expect(eventsList.locator('li').first()).toContainText('Slug');
	await expect(eventsList.locator('li').first()).toContainText('Submissions Open At');
	await expect(eventsList.locator('li').first()).toContainText('Submissions Close At');
	await expect(eventsList.locator('li').first()).toContainText('Voting Open At');
	await expect(eventsList.locator('li').first()).toContainText('Voting Close At');

	// Sorting should work
	await expect(async () => {
		const newest = await seededEventOrder(page);
		expect(newest[0]).toBe('Open Canvas');
		expect(newest.at(-1)).toBe('Mesozoic Masterpieces');
	}).toPass();
	await page.goto('/admin/events?sortBy=oldest');
	await expect(async () => {
		const oldest = await seededEventOrder(page);
		expect(oldest[0]).toBe('Mesozoic Masterpieces');
		expect(oldest.at(-1)).toBe('Open Canvas');
	}).toPass();

	// Search filter should work
	await page.getByPlaceholder('Search').fill('debug');
	await expect(eventsList.locator('li').first()).toContainText('Debug Derby');
	await expect(eventsList.locator('li').last()).not.toContainText('Mesozoic Masterpieces');
	await expect(page).toHaveURL(/.*[?&]q=debug.*/);
});

test('Admin should be able to create and edit events', async ({ page }) => {
	test.setTimeout(60_000);
	await page.setViewportSize({ width: 1280, height: 1200 });
	await page.goto('/admin/events');
	// First, try accessing the admin page without authentication
	const response = await page.goto('/admin/categories');
	expect(response?.status()).toBe(StatusCodes.UNAUTHORIZED);

	// Continue with the rest of the test (login and category management)
	await page.getByRole('link', { name: 'Log in' }).click();
	await page.locator('input[name="email"]').click();
	await page.locator('input[name="email"]').fill('john.doe@example.com');
	await page.locator('input[name="email"]').press('Tab');
	await page.locator('input[name="password"]').click();
	await page.locator('input[name="password"]').fill('password');
	await page.locator('.login-button').click();
	await page.waitForURL('/profile');

	await page.getByRole('button', { name: 'john_doe avatar' }).click();
	await page.getByRole('link', { name: 'Admin' }).click();
	await page.waitForURL('/admin/entries');
	await page.getByRole('link', { name: 'Events' }).click();
	await page.waitForURL('/admin/events');
	await page.getByRole('link', { name: 'Add events' }).click();
	await page.locator('input[name="name"]').click();
	await page.locator('input[name="name"]').fill('My test event');
	await page.locator('input[name="name"]').press('Tab');
	await page.locator('input[name="tagline"]').fill('Best test ever');
	await page.locator('input[name="tagline"]').press('Tab');
	await page.locator('input[name="description"]').fill('This is a test description');
	await page.locator('input[name="description"]').press('Tab');
	await page.getByRole('spinbutton', { name: 'month, Submissions Open At' }).press('Tab');
	await page.getByRole('spinbutton', { name: 'year, Submissions Open At' }).press('Tab');
	await page.getByRole('spinbutton', { name: 'hour, Submissions Open At' }).press('Tab');
	await page.getByRole('spinbutton', { name: 'minute, Submissions Open At' }).press('Tab');
	await page.getByRole('spinbutton', { name: 'month, Submissions Close At' }).press('Tab');
	await page.getByRole('spinbutton', { name: 'day, Submissions Close At' }).press('Tab');
	await page.getByRole('spinbutton', { name: 'year, Submissions Close At' }).press('ArrowUp');
	await page.getByRole('spinbutton', { name: 'year, Submissions Close At' }).press('ArrowLeft');
	await page.getByRole('spinbutton', { name: 'day, Submissions Close At' }).press('ArrowLeft');
	await page.getByRole('spinbutton', { name: 'month, Submissions Close At' }).press('ArrowRight');
	await page.getByRole('button', { name: 'Add Rule' }).click();
	await page.locator('form').getByRole('listitem').getByRole('textbox').fill('My first rule');
	await page.locator('form').getByRole('listitem').getByRole('textbox').press('Enter');
	await page.getByRole('textbox').nth(4).fill('Second rule');
	await page.getByRole('textbox').nth(4).press('Enter');
	await page.getByRole('button', { name: 'Add Category' }).click();
	const categoryTrigger = page.getByRole('combobox').filter({ hasText: 'Select a category' });
	await categoryTrigger.evaluate((el) => el.scrollIntoView({ block: 'center' }));
	await categoryTrigger.click();
	await selectDropdownOption(page, 'Archeological Photography');
	await expect(
		page.getByRole('heading', { name: 'Category: Archeological Photography' })
	).toBeVisible();
	const archeologyCategory = categoryCard(page, 'Archeological Photography');
	await archeologyCategory.getByRole('button', { name: 'Add Rule' }).click();
	const archeologyRule = archeologyCategory.locator('.category-rule').last();
	await expect(archeologyRule).toBeVisible();
	await archeologyRule.fill('First category rule');
	await archeologyRule.press('Enter');
	await page.getByRole('button', { name: 'Create Event' }).click();
	await page.waitForURL('/admin/events');
	const entityListLocator = page.locator('.entity-list');
	const listItemLocator = entityListLocator.locator('li').filter({ hasText: 'My test event' });
	await listItemLocator.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Edit' }).click();
	await page.locator('input[name="name"]').click();
	await page.locator('input[name="name"]').fill('My test event edited');
	await page.locator('input[name="name"]').press('Tab');
	await page.locator('input[name="description"]').press('ArrowRight');
	await page
		.locator('input[name="description"]')
		.fill("This is a test description that's also edited");
	await page.getByRole('spinbutton', { name: 'day, Voting Open At' }).click();
	await page.locator('.relative > .relative > .lucide-icon').first().click();
	await page.locator('input[type="text"]').nth(2).click();
	await page.locator('input[type="text"]').nth(2).fill('My first rule edited');
	await page
		.locator('form div')
		.filter({ hasText: 'General Rules Add Rule' })
		.getByRole('button')
		.click();
	await page.locator('li:nth-child(3) > div > .relative > .w-full').fill('third rule added');
	await page.getByRole('button', { name: 'Add Category' }).click();
	const secondCategoryTrigger = page.getByRole('combobox').filter({ hasText: 'Select a category' });
	await secondCategoryTrigger.evaluate((el) => el.scrollIntoView({ block: 'center' }));
	await secondCategoryTrigger.click();
	await selectDropdownOption(page, 'Prehistoric Sounds');
	await expect(page.getByRole('heading', { name: 'Category: Prehistoric Sounds' })).toBeVisible();
	const prehistoricCategory = categoryCard(page, 'Prehistoric Sounds');
	await prehistoricCategory.getByRole('button', { name: 'Add Rule' }).click();
	const prehistoricRule = prehistoricCategory.locator('.category-rule').last();
	await expect(prehistoricRule).toBeVisible();
	await prehistoricRule.fill('added category');
	await prehistoricRule.press('Enter');
	await page.getByRole('button', { name: 'Update Event' }).click();

	const itemLocator = page.locator('li').filter({ hasText: 'My test event edited' });
	await itemLocator.getByRole('button').nth(1).click();
	await page.locator('html').click();
	await expect(itemLocator.getByText('My test event edited')).toBeVisible();
});

test('Admin must confirm before removing a Category from an Event', async ({ page }) => {
	test.setTimeout(60_000);
	await page.setViewportSize({ width: 1280, height: 1200 });

	await loginAsAdminAndGoToEvents(page);
	await page.goto('/admin/events/create');

	await page.getByRole('button', { name: 'Add Category' }).click();
	const firstCategoryTrigger = page.getByRole('combobox').filter({ hasText: 'Select a category' });
	await firstCategoryTrigger.evaluate((el) => el.scrollIntoView({ block: 'center' }));
	await firstCategoryTrigger.click();
	await selectDropdownOption(page, 'Archeological Photography');

	await page.getByRole('button', { name: 'Add Category' }).click();
	const secondCategoryTrigger = page.getByRole('combobox').filter({ hasText: 'Select a category' });
	await secondCategoryTrigger.evaluate((el) => el.scrollIntoView({ block: 'center' }));
	await secondCategoryTrigger.click();
	await selectDropdownOption(page, 'Prehistoric Sounds');

	const archeologyHeading = page.getByRole('heading', {
		name: 'Category: Archeological Photography'
	});
	const prehistoricHeading = page.getByRole('heading', {
		name: 'Category: Prehistoric Sounds'
	});
	await expect(archeologyHeading).toBeVisible();
	await expect(prehistoricHeading).toBeVisible();

	const archeologyCategory = categoryCard(page, 'Archeological Photography');
	await archeologyCategory.getByRole('button', { name: 'Remove' }).click();
	await expect(page.getByRole('heading', { name: 'Remove Category' })).toBeVisible();
	await expect(archeologyHeading).toBeVisible();

	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page.getByRole('heading', { name: 'Remove Category' })).not.toBeVisible();
	await expect(archeologyHeading).toBeVisible();

	await archeologyCategory.getByRole('button', { name: 'Remove' }).click();
	await expect(page.getByRole('heading', { name: 'Remove Category' })).toBeVisible();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click();
	await expect(archeologyHeading).not.toBeVisible();
	await expect(page.getByRole('heading', { name: 'Remove Category' })).not.toBeVisible();
	await expect(page.getByRole('alertdialog')).toHaveCount(0);
	await expect(prehistoricHeading).toBeVisible();
});

test('Admin can Duplicate an Event from the row action menu', async ({ page }) => {
	test.setTimeout(60_000);
	await page.setViewportSize({ width: 1280, height: 1200 });

	await loginAsAdminAndGoToEvents(page);

	const sourceTagline = 'Where breaking things is part of the fun!';
	const sourceDescription =
		'Join our quirky beta testing event where finding bugs is celebrated and edge cases are embraced. Submit your most creative ways of stress-testing applications, or just help us find interesting ways to make things go wrong!';

	const sourceName = 'Debug Derby';
	const debugDerbyRow = page
		.locator('.entity-list li')
		.filter({ has: page.getByText(sourceName, { exact: true }) });
	await debugDerbyRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Duplicate' }).click();
	await page.waitForURL(/\/admin\/events\/create\?from=\d+/);
	const sourceEventId = new URL(page.url()).searchParams.get('from');
	expect(sourceEventId).toBeTruthy();

	await expect(page.locator('input[name="name"]')).toHaveValue(`${sourceName} (copy)`);
	await expect(page.locator('input[name="tagline"]')).toHaveValue(sourceTagline);
	await expect(page.locator('input[name="description"]')).toHaveValue(sourceDescription);

	const duplicateDates = await readEventFormDates(page);
	expectFreshCreateEventDateDefaults(duplicateDates);

	await page.goto('/admin/events/create');
	const blankCreateDates = await readEventFormDates(page);
	expectFreshCreateEventDateDefaults(blankCreateDates);
	expectEventFormDatesMatch(duplicateDates, blankCreateDates);

	await page.goto(`/admin/events/create?from=${sourceEventId}`);
	await page.waitForURL(/\/admin\/events\/create\?from=\d+/);

	const generalRules = page.locator('form .event-rule');
	await expect(generalRules).toHaveCount(2);
	await expect(generalRules.nth(0)).toHaveValue(
		'Submissions must not use copyrighted material without explicit rights or licenses.'
	);
	await expect(generalRules.nth(0)).toBeDisabled();
	await expect(generalRules.nth(1)).toHaveValue(
		'Kreacon may use and publish submissions on their websites/newsletters with appropriate attribution and links.'
	);
	await expect(generalRules.nth(1)).toBeDisabled();

	await expect(
		page.getByRole('heading', { name: 'Category: Archeological Photography' })
	).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Category: Prehistoric Sounds' })).toBeVisible();
	await expect(
		page.getByRole('heading', { name: 'Category: Zoological Animations' })
	).toBeVisible();

	const archeologyCategory = categoryCard(page, 'Archeological Photography');
	const archeologyRules = archeologyCategory.locator('.category-rule');
	await expect(archeologyRules).toHaveCount(3);
	await expect(archeologyRules.nth(0)).toHaveValue(
		"The 'General Rules' apply to all competition categories."
	);
	await expect(archeologyRules.nth(0)).toBeDisabled();

	const duplicateName = 'Duplicated Debug Derby Event';
	await page.locator('input[name="name"]').fill(duplicateName);
	await page.getByRole('button', { name: 'Create Event' }).click();
	await page.waitForURL('/admin/events');

	await expect(page.locator('.entity-list li').filter({ hasText: duplicateName })).toBeVisible();

	const duplicateRow = page.locator('.entity-list li').filter({ hasText: duplicateName });
	await duplicateRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Edit' }).click();
	await expect(page.locator('input[name="tagline"]')).toHaveValue(sourceTagline);
	await expect(page.locator('input[name="description"]')).toHaveValue(sourceDescription);
	await expect(page.locator('form .event-rule')).toHaveCount(2);

	await page.goto(`/admin/events/${sourceEventId}/edit`);
	await expect(page.locator('input[name="name"]')).toHaveValue(sourceName);
	await expect(page.locator('input[name="tagline"]')).toHaveValue(sourceTagline);

	await page.goto('/admin/events/create?from=999999');
	await expect(page.locator('input[name="name"]')).toHaveValue('');
	await expect(page.locator('input[name="tagline"]')).toHaveValue('');
	await expect(page.locator('input[name="description"]')).toHaveValue('');
	await expect(page.locator('form .event-rule')).toHaveCount(0);
});

test('Admin can turn Ticket required off and Duplicate keeps it', async ({ page }) => {
	test.setTimeout(60_000);
	await page.setViewportSize({ width: 1280, height: 1200 });
	await loginAsAdminAndGoToEvents(page);

	const ticketRequired = page.getByLabel('Ticket required');

	// Defaults to on for a new Event
	await page.goto('/admin/events/create');
	await expect(ticketRequired).toBeChecked();

	// Duplicating a Ticket required Event keeps it on, then turn it off and save
	const sourceRow = page
		.locator('.entity-list li')
		.filter({ has: page.getByText('Debug Derby', { exact: true }) });
	await page.goto('/admin/events');
	await sourceRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Duplicate' }).click();
	await page.waitForURL(/\/admin\/events\/create\?from=\d+/);
	await expect(ticketRequired).toBeChecked();

	const openName = 'Open Debug Derby';
	await page.locator('input[name="name"]').fill(openName);
	await ticketRequired.uncheck();
	await page.getByRole('button', { name: 'Create Event' }).click();
	await page.waitForURL('/admin/events');

	// Saved off: the edit form shows it off
	const openRow = page.locator('.entity-list li').filter({ hasText: openName });
	await openRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Edit' }).click();
	await expect(ticketRequired).not.toBeChecked();

	// Duplicate of the open Event stays off
	await page.goto('/admin/events');
	await openRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Duplicate' }).click();
	await page.waitForURL(/\/admin\/events\/create\?from=\d+/);
	await expect(ticketRequired).not.toBeChecked();
});

test('Admin can open Tickets filtered to an Event from the Events list', async ({ page }) => {
	await loginAsAdminAndGoToEvents(page);

	const debugDerbyRow = page
		.locator('.entity-list li')
		.filter({ has: page.getByText('Debug Derby', { exact: true }) });
	await debugDerbyRow.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Show tickets' }).click();
	await page.waitForURL(/\/admin\/tickets\?event=\d+/);

	await expect(page.getByPlaceholder('Filter by event')).toHaveValue('Debug Derby');
	await expect(page.locator('.pagination')).toContainText('Showing');
	await expect(page.locator('.pagination')).toContainText(/\d+-\d+ of \d+/);
	const ticketsList = page.locator('.entity-list').filter({ hasText: 'TEST-TICKET-CODE' });
	await expect(ticketsList).toContainText('Debug Derby');
	await expect(ticketsList.getByText('john_doe').first()).toBeVisible();
	await expect(ticketsList.getByText('alice_smith').first()).toBeVisible();
	await expect(ticketsList).not.toContainText('Mesozoic Masterpieces');
	await expect(ticketsList).not.toContainText('Fossil Finds');
	await expect(ticketsList).not.toContainText('Beacon 2026');
});

test('Admin edits the venue network, adds their IP, and Duplicate copies it', async ({ page }) => {
	test.setTimeout(60_000);
	await page.setViewportSize({ width: 1280, height: 1200 });
	await loginAsAdminAndGoToEvents(page);

	const venueNetwork = page.getByLabel('Venue network', { exact: true }).last();

	await page.goto('/admin/events/create');
	await page.locator('input[name="name"]').fill('Venue Network Event');
	await page.locator('input[name="tagline"]').fill('Tag');
	await page.locator('input[name="description"]').fill('Desc');
	await venueNetwork.fill('158.174.191.112/29');
	await page.getByRole('button', { name: 'Add my current IP' }).click();
	await expect(venueNetwork).toHaveValue(/^158\.174\.191\.112\/29\n\S+\/32$/);

	await venueNetwork.fill('not-a-cidr');
	await page.getByRole('button', { name: 'Create Event' }).click();
	await expect(page.getByText('Enter an IPv4 CIDR')).toBeVisible();

	await venueNetwork.fill('158.174.191.112/29');
	await page.getByRole('button', { name: 'Create Event' }).click();
	await page.waitForURL('/admin/events');

	const row = page.locator('.entity-list li').filter({ hasText: 'Venue Network Event' });
	await row.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Edit' }).click();
	await expect(venueNetwork).toHaveValue('158.174.191.112/29');

	await page.goto('/admin/events');
	await row.getByRole('button').nth(1).click();
	await page.getByRole('menuitem', { name: 'Duplicate' }).click();
	await page.waitForURL(/\/admin\/events\/create\?from=\d+/);
	await expect(venueNetwork).toHaveValue('158.174.191.112/29');
});
