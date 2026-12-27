// PROTOTYPE (#292 "What does the instant voting page look like?"), throwaway.
// A fake Screening and a fake viewer, all in memory. Nothing reaches the server.
import { fixtures as audio } from '../../prototype-screening-audio/fixtures';
import { fixtures, type Fixture } from '../../prototype-screening-cards/fixtures';

export type Phase = 'pre-show' | 'category' | 'entry' | 'outro' | 'off';
export type Conn = 'live' | 'polling' | 'offline';
export type Auth = 'signed-out' | 'unverified' | 'no-ticket' | 'checked-in';
export type Entry = Fixture & { category: string };

/** Seven presets; the 8th slot opens the full picker. */
export const PRESETS = ['🔥', '👏', '😍', '🎉', '🤯', '💯', '😂'];

const pick = (key: string) => fixtures.find((f) => f.key === key)!;

export const program: { category: string; entries: Entry[] }[] = [
	{ category: 'Freestyle Graphics', entries: [pick('normal'), pick('long'), pick('bright')] },
	{ category: 'Freestyle Photo', entries: [pick('portrait')] },
	{ category: 'Stop Motion', entries: [pick('wide')] },
	{ category: 'Prerendered Music', entries: [audio[0], { ...audio[1], id: 'QuietLoudHeron' }] },
	{ category: 'Oldschool Graphics', entries: [pick('pixel')] }
].map((g) => ({ ...g, entries: g.entries.map((e) => ({ ...e, category: g.category })) }));

type Step = { phase: Phase; cat: number; entry: number };
const steps: Step[] = [
	{ phase: 'pre-show', cat: -1, entry: -1 },
	...program.flatMap((g, cat) => [
		{ phase: 'category' as const, cat, entry: -1 },
		...g.entries.map((_, entry) => ({ phase: 'entry' as const, cat, entry }))
	]),
	{ phase: 'outro', cat: -1, entry: -1 },
	{ phase: 'off', cat: -1, entry: -1 }
];

class Sim {
	step = $state(3);
	conn = $state<Conn>('live');
	auth = $state<Auth>('checked-in');
	votingOpen = $state(true);
	autorun = $state(false);
	cooldown = $state(350);
	checkInDialog = $state(false);
	votes = $state<Record<string, boolean>>({});
	/** entryId → the viewer's latest Reaction (only the latest is stored). */
	reactions = $state<Record<string, string>>({});
	/** Every tap the throttle let through, for the debug readout. */
	sent = $state(0);
	/** State the page last heard; frozen while offline. */
	heard = $state(3);

	get s() {
		return steps[this.heard];
	}
	get phase() {
		return this.s.phase;
	}
	get category() {
		return this.s.cat >= 0 ? program[this.s.cat] : null;
	}
	get entry(): Entry | null {
		return this.s.phase === 'entry' ? program[this.s.cat].entries[this.s.entry] : null;
	}
	/** Entries already shown, newest first (not counting the one on screen). */
	get earlier(): Entry[] {
		const out: Entry[] = [];
		const upto = this.phase === 'outro' || this.phase === 'off' ? steps.length : this.heard;
		for (let i = 0; i < upto; i++) {
			const st = steps[i];
			if (st.phase === 'entry') out.push(program[st.cat].entries[st.entry]);
		}
		return out.reverse();
	}
	get index() {
		return { cat: this.s.cat + 1, cats: program.length, entry: this.s.entry + 1 };
	}
	get canVote() {
		return this.auth === 'checked-in' && this.votingOpen && this.conn !== 'offline';
	}
	get canReact() {
		return (this.auth === 'checked-in' || this.auth === 'no-ticket') && this.conn !== 'offline';
	}
	go(n: number) {
		this.step = Math.max(0, Math.min(steps.length - 1, n));
		if (this.conn !== 'offline') this.heard = this.step;
	}
	jump(phase: Phase) {
		this.go(steps.findIndex((s) => s.phase === phase));
	}
	setConn(c: Conn) {
		this.conn = c;
		if (c !== 'offline') this.heard = this.step;
	}
	toggleVote(id: string) {
		if (!this.canVote) return;
		this.votes[id] = !this.votes[id];
	}
	react(id: string, emoji: string) {
		if (!this.canReact) return;
		this.reactions[id] = emoji;
		this.sent++;
	}
	/** Signed-out flow: sign in or sign up, come back, Check-in gives a Ticket silently. */
	signIn() {
		this.auth = 'checked-in';
		this.checkInDialog = true;
	}
	get total() {
		return steps.length;
	}
	get votedCount() {
		return Object.values(this.votes).filter(Boolean).length;
	}
}

export const sim = new Sim();

let timer: ReturnType<typeof setInterval> | undefined;
$effect.root(() => {
	$effect(() => {
		clearInterval(timer);
		if (sim.autorun) timer = setInterval(() => sim.go((sim.step + 1) % sim.total), 5000);
	});
});
