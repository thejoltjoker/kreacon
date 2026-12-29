/** Shared columns/with shape for entry detail and cover loads. */
export const entryDetailColumns = {
	id: true,
	userId: true,
	eventId: true,
	title: true,
	views: true,
	createdAt: true,
	status: true,
	license: true,
	description: true
} as const;

export const entryDetailWith = {
	media: {
		columns: {
			url: true,
			type: true,
			name: true
		}
	},
	category: {
		columns: {
			id: true,
			name: true
		}
	},
	event: {
		columns: {
			name: true,
			id: true,
			votingOpenAt: true,
			votingCloseAt: true,
			resultsPublishedAt: true,
			ticketRequired: true
		}
	},
	preview: {
		columns: {
			url: true
		}
	},
	recording: {
		columns: {
			url: true
		}
	},
	user: {
		columns: {
			username: true
		},
		with: {
			avatar: { columns: { url: true } }
		}
	}
} as const;

export const entryCoverColumns = {
	id: true,
	title: true,
	views: true,
	createdAt: true,
	status: true,
	license: true,
	description: true
} as const;
