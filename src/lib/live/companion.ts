import { previewUrlOrStandIn } from '#lib/entries/preview';
import type { ScreeningItem } from '#lib/screening/buildScreeningPlan';
import type { OnAirState } from '#lib/screening/onAir';

export type CompanionEntry = {
	id: string;
	title: string;
	author: string;
	categoryName: string;
	previewUrl: string;
};

export type VoteTicket = 'allowed' | 'missing' | 'revoked';

export type ViewerNotice = 'sign-in' | 'verify' | 'no-ticket' | 'revoked' | 'voting-closed';

export const REACTION_PRESETS = ['🔥', '👏', '😍', '🎉', '🤯', '💯', '😂'];

const TAP_COOLDOWN_MS = 200;

export function viewerAccess({
	signedIn,
	verified,
	voteTicket,
	votingOpen
}: {
	signedIn: boolean;
	verified: boolean;
	voteTicket: VoteTicket;
	votingOpen: boolean;
}): { notice: ViewerNotice | null; canVote: boolean; canReact: boolean } {
	if (!signedIn) return { notice: 'sign-in', canVote: false, canReact: false };
	if (!verified) return { notice: 'verify', canVote: false, canReact: false };
	if (!votingOpen) return { notice: 'voting-closed', canVote: false, canReact: true };
	if (voteTicket === 'revoked') return { notice: 'revoked', canVote: false, canReact: true };
	if (voteTicket === 'missing') return { notice: 'no-ticket', canVote: false, canReact: true };
	return { notice: null, canVote: true, canReact: true };
}

export function previousEntries(entries: CompanionEntry[], state: OnAirState): CompanionEntry[] {
	const before = (index: number) => entries.slice(0, Math.max(index, 0)).reverse();
	switch (state.kind) {
		case 'entry':
			return before(entries.findIndex((entry) => entry.id === state.entryId));
		case 'category':
			return before(entries.findIndex((entry) => entry.categoryName === state.name));
		case 'outro':
		case 'off':
			return [...entries];
		default:
			return [];
	}
}

export function companionEntriesFromPlan(
	plan: ScreeningItem[],
	previewUrls: Record<string, string | null>
): CompanionEntry[] {
	return plan.flatMap((item): CompanionEntry[] => {
		if (item.kind !== 'entry') return [];
		const url = previewUrls[item.entryId];
		return [
			{
				id: item.entryId,
				title: item.title,
				author: item.author,
				categoryName: item.categoryName,
				previewUrl: previewUrlOrStandIn({ preview: url ? { url } : null })
			}
		];
	});
}

export function createTapGate(now: () => number = Date.now) {
	let last = -Infinity;
	return () => {
		const at = now();
		if (at - last < TAP_COOLDOWN_MS) return false;
		last = at;
		return true;
	};
}
