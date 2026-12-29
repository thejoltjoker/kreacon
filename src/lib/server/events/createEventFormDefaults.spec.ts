import { describe, expect, it } from 'vitest';
import {
	getDefaultCreateEventInitialValues,
	mapEventToDuplicateCreateEventSchema
} from './createEventFormDefaults';

const baseEvent = {
	name: 'Derby',
	tagline: 'Tag',
	description: 'Desc',
	venueNetwork: [],
	rules: [],
	eventCategories: []
};

describe('Ticket required defaults', () => {
	it('is on for a fresh Event', () => {
		expect(getDefaultCreateEventInitialValues().ticketRequired).toBe(true);
	});

	it('Duplicate carries Ticket required off over', () => {
		const form = mapEventToDuplicateCreateEventSchema(
			{ ...baseEvent, ticketRequired: false },
			new Set()
		);
		expect(form.ticketRequired).toBe(false);
	});

	it('Duplicate carries Ticket required on over', () => {
		const form = mapEventToDuplicateCreateEventSchema(
			{ ...baseEvent, ticketRequired: true },
			new Set()
		);
		expect(form.ticketRequired).toBe(true);
	});
});

describe('venue network', () => {
	it('is empty for a fresh Event', () => {
		expect(getDefaultCreateEventInitialValues().venueNetwork).toEqual([]);
	});

	it('Duplicate copies the list', () => {
		const form = mapEventToDuplicateCreateEventSchema(
			{ ...baseEvent, ticketRequired: true, venueNetwork: ['158.174.191.112/29'] },
			new Set()
		);
		expect(form.venueNetwork).toEqual(['158.174.191.112/29']);
	});
});
