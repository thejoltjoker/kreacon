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

export type RankedEntry = { entryId: string; rank: number };

export type CategoryRanking = { categoryId: number; entries: RankedEntry[] };

export type EventRanking = {
	categories: CategoryRanking[];
	winners: string[];
	audienceFavorite: string[];
};

type Scored = { id: string; categoryId: number; votes: number; total: number };

function byVotesThenTotal(a: Scored, b: Scored) {
	return b.votes - a.votes || b.total - a.total;
}

function isLevel(a: Scored, b: Scored) {
	return a.votes === b.votes && a.total === b.total;
}

export function rankEntries(entries: RankableEntry[]): EventRanking {
	const scored: Scored[] = entries.filter(canPublicViewerSeeEntry).map((entry) => {
		const reactions = entry.reactions.filter((r) => r.userId !== entry.userId).length;
		return {
			id: entry.id,
			categoryId: entry.categoryId,
			votes: entry.votes,
			total: entry.votes + reactions
		};
	});

	const byCategory = new Map<number, Scored[]>();
	for (const item of scored) {
		const list = byCategory.get(item.categoryId) ?? [];
		list.push(item);
		byCategory.set(item.categoryId, list);
	}

	const categories: CategoryRanking[] = [...byCategory].map(([categoryId, items]) => {
		const sorted = [...items].sort(byVotesThenTotal);
		let rank = 1;
		return {
			categoryId,
			entries: sorted.map((item, index) => {
				if (index > 0 && !isLevel(sorted[index - 1], item)) rank = index + 1;
				return { entryId: item.id, rank };
			})
		};
	});

	const votesById = new Map(scored.map((item) => [item.id, item.votes]));
	const winners = categories.flatMap(({ entries: ranked }) =>
		ranked
			.filter((item) => item.rank === 1 && (votesById.get(item.entryId) ?? 0) > 0)
			.map((item) => item.entryId)
	);

	const overall = [...scored].sort(byVotesThenTotal);
	const top = overall[0];
	const audienceFavorite =
		top && top.votes > 0 ? overall.filter((item) => isLevel(top, item)).map((item) => item.id) : [];

	return { categories, winners, audienceFavorite };
}
