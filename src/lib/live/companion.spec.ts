import { describe, expect, it } from 'vitest';
import type { ScreeningItem } from '#lib/screening/buildScreeningPlan';
import {
	companionEntriesFromPlan,
	createTapGate,
	previousEntries,
	viewerAccess,
	type CompanionEntry
} from './companion';

const entry = (id: string, categoryName: string): CompanionEntry => ({
	id,
	title: `Title ${id}`,
	author: `author-${id}`,
	categoryName,
	previewUrl: `/p/${id}.jpg`
});

const ordered = [entry('a', 'Graphics'), entry('b', 'Graphics'), entry('c', 'Music')];

describe('viewerAccess', () => {
	const base = { signedIn: true, verified: true, voteTicket: 'allowed', votingOpen: true } as const;

	it('lets a verified Ticket holder vote and react in an open window', () => {
		expect(viewerAccess(base)).toEqual({ notice: null, canVote: true, canReact: true });
	});

	it('asks a signed-out visitor to sign in, with nothing allowed', () => {
		expect(viewerAccess({ ...base, signedIn: false, verified: false })).toEqual({
			notice: 'sign-in',
			canVote: false,
			canReact: false
		});
	});

	it('asks an unverified User to verify their email', () => {
		expect(viewerAccess({ ...base, verified: false })).toEqual({
			notice: 'verify',
			canVote: false,
			canReact: false
		});
	});

	it('tells a User without a Ticket to join the Wi-Fi, but lets them react', () => {
		expect(viewerAccess({ ...base, voteTicket: 'missing' })).toEqual({
			notice: 'no-ticket',
			canVote: false,
			canReact: true
		});
	});

	it('reports a revoked Ticket, still allowing Reactions', () => {
		expect(viewerAccess({ ...base, voteTicket: 'revoked' })).toEqual({
			notice: 'revoked',
			canVote: false,
			canReact: true
		});
	});

	it('says voting is closed outside the window, even without a Ticket', () => {
		expect(viewerAccess({ ...base, votingOpen: false, voteTicket: 'missing' })).toEqual({
			notice: 'voting-closed',
			canVote: false,
			canReact: true
		});
	});
});

describe('previousEntries', () => {
	it('lists the Entries shown before the one on screen, newest first', () => {
		expect(previousEntries(ordered, { kind: 'entry', entryId: 'c' }).map((e) => e.id)).toEqual([
			'b',
			'a'
		]);
	});

	it('is empty before the first Entry', () => {
		expect(previousEntries(ordered, { kind: 'entry', entryId: 'a' })).toEqual([]);
		expect(previousEntries(ordered, { kind: 'pre-show' })).toEqual([]);
	});

	it('lists the Entries before a Category on its card', () => {
		const state = { kind: 'category', name: 'Music', n: 2, total: 2 } as const;
		expect(previousEntries(ordered, state).map((e) => e.id)).toEqual(['b', 'a']);
	});

	it('lists every Entry in outro and off, in show order', () => {
		expect(previousEntries(ordered, { kind: 'outro' }).map((e) => e.id)).toEqual(['a', 'b', 'c']);
		expect(previousEntries(ordered, { kind: 'off' }).map((e) => e.id)).toEqual(['a', 'b', 'c']);
	});

	it('shows nothing earlier for an Entry the page has not heard of', () => {
		expect(previousEntries(ordered, { kind: 'entry', entryId: 'zzz' })).toEqual([]);
	});
});

describe('companionEntriesFromPlan', () => {
	const item = (entryId: string, categoryName: string): ScreeningItem => ({
		kind: 'entry',
		entryId,
		title: `Title ${entryId}`,
		author: `author-${entryId}`,
		categoryName,
		n: 1,
		total: 1,
		mediaType: 'image',
		mediaId: 'm',
		previewId: null,
		recordingId: null,
		duration: { rule: 'fixed', ms: 1 }
	});

	it('takes Entries in show order and stands in for a missing Preview', () => {
		const plan: ScreeningItem[] = [
			{ kind: 'pre-show', duration: { rule: 'held' } },
			item('b', 'Graphics'),
			item('a', 'Music'),
			{ kind: 'outro', duration: { rule: 'held' } }
		];
		const result = companionEntriesFromPlan(plan, { b: '/p/b.jpg' });
		expect(result.map((e) => e.id)).toEqual(['b', 'a']);
		expect(result[0].previewUrl).toBe('/p/b.jpg');
		expect(result[1].previewUrl).toBe('/images/audio-stand-in.png');
	});
});

describe('createTapGate', () => {
	it('ignores taps within 200 ms of the last accepted one', () => {
		let now = 1000;
		const gate = createTapGate(() => now);
		expect(gate()).toBe(true);
		now = 1199;
		expect(gate()).toBe(false);
		now = 1200;
		expect(gate()).toBe(true);
	});

	it('does not extend the cooldown with ignored taps', () => {
		let now = 0;
		const gate = createTapGate(() => now);
		gate();
		now = 150;
		gate();
		now = 200;
		expect(gate()).toBe(true);
	});
});
