import { EXPORT_FPS, type ExportLayout, type SpineClip } from './exportLayout';

function formatTimecode(frames: number) {
	const seconds = Math.floor(frames / EXPORT_FPS);
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}:${pad(frames % EXPORT_FPS)}`;
}

function formatDuration(frames: number) {
	const seconds = Math.round(frames / EXPORT_FPS);
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function categoryJumpKey(categoryNumber: number) {
	if (categoryNumber <= 10) return `${categoryNumber % 10}`;
	if (categoryNumber <= 20) return `Shift+${categoryNumber % 10}`;
	return `Shift+Right x${categoryNumber - 20} from Category 20`;
}

type EntryRole = Extract<SpineClip['role'], { type: 'entry' }>;
type CategoryRole = Extract<SpineClip['role'], { type: 'category' }>;

const FIXED_LABELS: Partial<Record<SpineClip['role']['type'], string>> = {
	'pre-show': 'Pre-show (held until Start)',
	title: 'Kreacon title',
	'hand-end': 'Hand-operated end',
	outro: 'Outro (held)'
};

function describeCategory(role: CategoryRole) {
	return `Category: ${role.name}${role.repeat ? ' (repeat)' : ''}`;
}

function describeEntry(role: EntryRole, entryNumber: number) {
	const live = role.live ? '  LIVE' : '';
	return `${String(entryNumber).padStart(3)}. ${role.title} by ${role.author} (${role.categoryName} ${role.n}/${role.total}, ${role.entryId})${live}`;
}

function roleText(role: SpineClip['role'], entryNumber: number): string | null {
	if (role.type === 'category') return describeCategory(role);
	if (role.type !== 'entry') return FIXED_LABELS[role.type] ?? null;
	if (role.part === 'card' && !role.live) return null;
	return describeEntry(role, entryNumber);
}

function describeClip(clip: SpineClip, entryNumber: number): string | null {
	const text = roleText(clip.role, entryNumber);
	if (text == null) return null;
	const when = formatTimecode(clip.startFrame);
	const length = formatDuration(clip.durationFrames);
	return `${when}  ${length}  ${text}`;
}

export function writeRunSheet(layout: ExportLayout): string {
	const lines: string[] = [`Run sheet: ${layout.eventName}`, ''];

	lines.push('Categories and jump keys', '');
	for (const clip of layout.spine) {
		if (clip.role.type !== 'category' || clip.role.repeat) continue;
		const { index, name, entryCount } = clip.role;
		lines.push(
			`  ${String(index).padStart(2)}. ${name} (${entryCount} ${entryCount === 1 ? 'Entry' : 'Entries'})  key: ${categoryJumpKey(index)}  at ${formatTimecode(clip.startFrame)}`
		);
	}
	lines.push(
		'',
		'Shift+Right also steps to the next Category; after the last one it leads to the hand-operated end.',
		''
	);

	const handEnd = layout.spine.find((clip) => clip.role.type === 'hand-end');
	if (handEnd) {
		lines.push(
			`Hand-operated end at ${formatTimecode(handEnd.startFrame)}: Entries marked LIVE are shown by hand. Press Next after each one.`,
			''
		);
	}

	lines.push('Running order', '');
	let count = 0;
	for (const clip of layout.spine) {
		const line = describeClip(clip, count + 1);
		if (line == null) continue;
		if (clip.role.type === 'entry') count += 1;
		lines.push(line);
	}
	lines.push('', `Total length ${formatTimecode(layout.totalFrames)}`, '');
	return lines.join('\n');
}
