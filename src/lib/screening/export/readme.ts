import { FALLBACK_MEDIA_MS, type ExportLayout } from './exportLayout';
import { RELINK_ROOT } from './fcpxml';

export function writeReadme(layout: ExportLayout): string {
	const offList = layout.files.filter((file) => file.offAllowList);
	const lines = [
		`${layout.eventName}: Screening export for DaVinci Resolve`,
		'',
		'Contents',
		'  timeline.fcpxml  the Screening as an FCPXML 1.10 timeline, 25 fps, 1920x1080',
		'  run-sheet.txt    Category order, jump keys and running times',
		'  media/           Entry files, cards and overlays, numbered in Screening order',
		'  music/           the Screening music playlist',
		'',
		'Timeline layout',
		'  V1  the sequence: cards and Entries',
		'  V2  one transparent overlay (bottom bar with the QR) per Entry',
		'  A1  the audio of music Entries',
		'  A2  the Screening music, under the pre-show and still Categories',
		'',
		'Import',
		'  1. Open DaVinci Resolve and create a project at 1920x1080, 25 fps.',
		`  2. File > Import > Timeline > Import AAF, EDL, XML, then pick timeline.fcpxml.`,
		'  3. If media shows offline, select the clips in the Media Pool, right-click and',
		`     Relink Selected Clips, then choose this folder. The timeline points at ${RELINK_ROOT}/${layout.folderName}/;`,
		'     Resolve relinks by file name.',
		'  4. Check the dips between items. If Resolve dropped them, cut hard or add them by hand.',
		'  5. Every QR code leads to the live companion page. Reactions are not part of the export.',
		''
	];
	if (offList.length > 0) {
		lines.push(
			'Files outside the allow-list (Resolve may not import these):',
			...offList.map((file) => `  ${file.path}`),
			''
		);
	}
	if (layout.warnings.length > 0) {
		lines.push('Warnings', ...layout.warnings.map((warning) => `  ${warning}`), '');
	}
	lines.push(
		`Items without a known length use ${FALLBACK_MEDIA_MS / 1000} s; the pre-show and outro are held for 10 s here, so extend them as needed.`,
		''
	);
	return lines.join('\n');
}
