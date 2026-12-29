import { canPublicViewerSeeEntry } from '#lib/entryVisibility';
import type { TicketStatus } from '#lib/types/ticketStatus';

export type RankableEntry = {
	id: string;
	userId: string;
	categoryId: number;
	status: string;
	ticket: { status: TicketStatus } | null | undefined;
	votes: number;
	reactions: { userId: string }[];
};

export type NamedCategory = { id: number; name: string };

export type RankedEntry = {
	entryId: string;
	rank: number | null;
	votes: number;
	reactions: number;
};

type CategoryRanking = { categoryId: number; entries: RankedEntry[] };

export type EventRanking = {
	categories: CategoryRanking[];
	winners: string[];
	audienceFavorite: string[];
};

type Tally = { id: string; categoryId: number; votes: number; reactions: number };

const votesPlusReactions = (item: Tally) => item.votes + item.reactions;

function byVotesThenVotesPlusReactions(a: Tally, b: Tally) {
	return b.votes - a.votes || votesPlusReactions(b) - votesPlusReactions(a);
}

function isLevel(a: Tally, b: Tally) {
	return a.votes === b.votes && votesPlusReactions(a) === votesPlusReactions(b);
}

export function rankEntries(entries: RankableEntry[]): EventRanking {
	const tallies: Tally[] = entries.filter(canPublicViewerSeeEntry).map((entry) => ({
		id: entry.id,
		categoryId: entry.categoryId,
		votes: entry.votes,
		reactions: entry.reactions.filter((r) => r.userId !== entry.userId).length
	}));

	const byCategory = new Map<number, Tally[]>();
	for (const item of tallies) {
		const list = byCategory.get(item.categoryId) ?? [];
		list.push(item);
		byCategory.set(item.categoryId, list);
	}

	const categories: CategoryRanking[] = [...byCategory].map(([categoryId, items]) => {
		const sorted = [...items].sort(byVotesThenVotesPlusReactions);
		const hasVotes = sorted[0].votes > 0;
		let rank = 1;
		return {
			categoryId,
			entries: sorted.map((item, index) => {
				if (index > 0 && !isLevel(sorted[index - 1], item)) rank = index + 1;
				return {
					entryId: item.id,
					rank: hasVotes ? rank : null,
					votes: item.votes,
					reactions: item.reactions
				};
			})
		};
	});

	const winners = categories.flatMap(({ entries: ranked }) =>
		ranked.filter((item) => item.rank === 1).map((item) => item.entryId)
	);

	const overall = [...tallies].sort(byVotesThenVotesPlusReactions);
	const top = overall[0];
	const audienceFavorite =
		top && top.votes > 0 ? overall.filter((item) => isLevel(top, item)).map((item) => item.id) : [];

	return { categories, winners, audienceFavorite };
}
