import { DIP_FRAMES, EXPORT_FPS, type ConnectedClip, type ExportLayout } from './exportLayout';

export const RELINK_ROOT = 'file:///RELINK_ME';

const DISSOLVE = { name: 'Cross Dissolve', uid: 'FxPlug:4731E73A-8DAC-4113-9A30-AE85B1761265' };

const escapeXml = (text: string) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const time = (frames: number) => (frames === 0 ? '0s' : `${frames}/${EXPORT_FPS}s`);

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/');

type Asset = {
	id: string;
	name: string;
	path: string;
	frames: number;
	video: boolean;
	audio: boolean;
};

export function writeFcpxml(layout: ExportLayout, options: { transitions: boolean }): string {
	const assets = new Map<string, Asset>();
	const assetFor = (path: string, name: string, video: boolean, audio: boolean, frames: number) => {
		const existing = assets.get(path);
		if (existing) {
			existing.frames = Math.max(existing.frames, frames);
			return existing;
		}
		const asset = { id: `a${assets.size + 1}`, name, path, frames, video, audio };
		assets.set(path, asset);
		return asset;
	};

	const connected = (clip: ConnectedClip, lane: number, parentStart: number) => {
		const asset = assetFor(clip.path, clip.name, !clip.isAudio, clip.isAudio, clip.sourceFrames);
		return `<asset-clip ref="${asset.id}" lane="${lane}" name="${escapeXml(clip.name)}" offset="${time(parentStart)}" start="${time(clip.isAudio ? clip.sourceStartFrame : 0)}" duration="${time(clip.durationFrames)}"/>`;
	};

	const spineXml: string[] = [];
	layout.spine.forEach((clip, index) => {
		const asset = assetFor(clip.path, clip.name, true, clip.hasAudio, clip.durationFrames);
		const children: string[] = [];
		const within = (startFrame: number) => startFrame - clip.startFrame;
		const clipEnd = clip.startFrame + clip.durationFrames;
		const owns = (c: ConnectedClip) =>
			c.startFrame >= clip.startFrame &&
			(c.startFrame < clipEnd || index === layout.spine.length - 1);
		for (const overlay of layout.overlays.filter(owns)) {
			children.push(connected(overlay, 1, within(overlay.startFrame)));
		}
		for (const audio of layout.entryAudio.filter(owns)) {
			children.push(connected(audio, -1, within(audio.startFrame)));
		}
		for (const music of layout.screeningMusic.filter(owns)) {
			children.push(connected(music, -2, within(music.startFrame)));
		}
		if (clip.marker != null) {
			children.push(
				`<marker start="0s" duration="1/${EXPORT_FPS}s" value="${escapeXml(clip.marker)}"/>`
			);
		}
		const open = `<asset-clip ref="${asset.id}" name="${escapeXml(clip.name)}" duration="${time(clip.durationFrames)}" start="0s" tcFormat="NDF"`;
		spineXml.push(
			children.length === 0
				? `${open}/>`
				: `${open}>\n${children.map((c) => `\t\t\t\t\t\t${c}`).join('\n')}\n\t\t\t\t\t</asset-clip>`
		);
		if (options.transitions && index < layout.spine.length - 1) {
			const half = DIP_FRAMES / 2;
			spineXml.push(
				`<transition name="${DISSOLVE.name}" offset="${time(clipEnd - half)}" duration="${time(DIP_FRAMES)}"><filter-video ref="fx1" name="${DISSOLVE.name}"/></transition>`
			);
		}
	});

	const assetXml = [...assets.values()].map((asset) => {
		const attrs = [
			`id="${asset.id}"`,
			`name="${escapeXml(asset.name)}"`,
			`start="0s"`,
			`duration="${time(asset.frames)}"`,
			`hasVideo="${asset.video ? 1 : 0}"`,
			...(asset.video ? ['format="r1"'] : []),
			`hasAudio="${asset.audio ? 1 : 0}"`,
			...(asset.audio ? ['audioSources="1"', 'audioChannels="2"', 'audioRate="48000"'] : [])
		].join(' ');
		return `\t\t<asset ${attrs}>\n\t\t\t<media-rep kind="original-media" src="${RELINK_ROOT}/${encodePath(`${layout.folderName}/${asset.path}`)}"/>\n\t\t</asset>`;
	});

	const effect = options.transitions
		? `\n\t\t<effect id="fx1" name="${DISSOLVE.name}" uid="${DISSOLVE.uid}"/>`
		: '';
	const name = escapeXml(`${layout.eventName} Screening`);
	return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fcpxml>
<fcpxml version="1.10">
	<resources>
		<format id="r1" name="FFVideoFormat1080p25" frameDuration="1/${EXPORT_FPS}s" width="1920" height="1080" colorSpace="1-1-1 (Rec. 709)"/>
${assetXml.join('\n')}${effect}
	</resources>
	<library>
		<event name="${name}">
			<project name="${name}">
				<sequence format="r1" duration="${time(layout.totalFrames)}" tcStart="0s" tcFormat="NDF" audioLayout="stereo" audioRate="48k">
					<spine>
${spineXml.map((line) => `\t\t\t\t\t${line}`).join('\n')}
					</spine>
				</sequence>
			</project>
		</event>
	</library>
</fcpxml>
`;
}
