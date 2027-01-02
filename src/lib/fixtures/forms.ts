import { z } from 'zod';
import { defaults } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import type { SuperValidated } from 'sveltekit-superforms';
import { createMusicTrackSchema } from '#lib/schemas/screeningSchema';

const entryFormSchema = z.object({
	title: z.string().min(3).max(60),
	description: z.string().max(500),
	category: z.string().min(1)
});

type EntryFormData = z.infer<typeof entryFormSchema>;

export const entryFormFixture: SuperValidated<EntryFormData> = defaults(
	{ title: '', description: '', category: '' },
	zod4(entryFormSchema)
);

export const filledEntryFormFixture: SuperValidated<EntryFormData> = {
	...entryFormFixture,
	data: {
		title: 'Midnight Drive',
		description: 'A synthwave track made for the weekly Event.',
		category: '1'
	}
};

export const invalidEntryFormFixture: SuperValidated<EntryFormData> = {
	...filledEntryFormFixture,
	data: { ...filledEntryFormFixture.data, title: 'Hi', category: '' },
	valid: false,
	posted: true,
	errors: {
		title: ['Title must be at least 3 characters'],
		category: ['Pick a Category']
	}
};

export const errorEntryFormFixture: SuperValidated<EntryFormData> = {
	...filledEntryFormFixture,
	valid: false,
	posted: true,
	message: { status: 'error', text: 'Could not save the Entry. Try again.' }
};

export const successEntryFormFixture: SuperValidated<EntryFormData> = {
	...filledEntryFormFixture,
	message: { status: 'success', text: 'Entry saved.' }
};

const ticketRequiredFormSchema = z.object({
	ticketRequired: z.boolean()
});

type TicketRequiredFormData = z.infer<typeof ticketRequiredFormSchema>;

export const ticketRequiredFormFixture: SuperValidated<TicketRequiredFormData> = defaults(
	{ ticketRequired: true },
	zod4(ticketRequiredFormSchema)
);

export const ticketNotRequiredFormFixture: SuperValidated<TicketRequiredFormData> = {
	...ticketRequiredFormFixture,
	data: { ticketRequired: false }
};

const musicTrackFormSchema = createMusicTrackSchema(10 * 1024 * 1024);

type MusicTrackFormData = z.infer<typeof musicTrackFormSchema>;

export const musicTrackFormFixture: SuperValidated<MusicTrackFormData> = defaults(
	zod4(musicTrackFormSchema)
);

export const invalidMusicTrackFormFixture: SuperValidated<MusicTrackFormData> = {
	...musicTrackFormFixture,
	valid: false,
	posted: true,
	errors: { track: ['A music track must be an mp3 or wav file'] }
};
