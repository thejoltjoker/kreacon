import { describe, expect, it } from 'vitest';
import { buildScreeningPlan } from '../buildScreeningPlan';
import { writeExport, type ExportDirectory } from './writeExport';

function fakeDirectory(written: Map<string, Blob | string>, prefix = ''): ExportDirectory {
	return {
		async getDirectoryHandle(name) {
			return fakeDirectory(written, `${prefix}${name}/`);
		},
		async getFileHandle(name) {
			return {
				async createWritable() {
					let data: Blob | string = '';
					return {
						async write(chunk) {
							data = chunk;
						},
						async close() {
							written.set(`${prefix}${name}`, data);
						}
					};
				}
			};
		}
	};
}

const plan = buildScreeningPlan(
	{
		categoryOrder: [1],
		seed: 1,
		locked: false,
		frozenEntryOrder: [],
		categoryCardMs: 5000,
		entryCardMs: 5000,
		stillMs: 15000
	},
	[
		{
			id: 'Pixel',
			title: 'Pixel',
			author: 'a',
			eventCategoryId: 1,
			categoryName: 'Gfx',
			mediaType: 'image',
			mediaId: 'm',
			previewId: null,
			recordingId: null,
			status: 'published',
			ticketStatus: 'active'
		}
	]
);

describe('writeExport', () => {
	it('writes the folder layout from the snapshot', async () => {
		const written = new Map<string, Blob | string>();
		await writeExport({
			eventSlug: 'beacon',
			eventName: 'Beacon',
			plan,
			files: {
				Pixel: {
					media: { url: '/f/p.png', size: 3, type: 'image/png' },
					preview: null,
					recording: null
				}
			},
			music: [],
			storage: { get: async (key) => ({ blob: new Blob([key]), sourceUrl: '' }) },
			directory: fakeDirectory(written),
			renderCard: async (card) => new Blob([card.kind]),
			measureDuration: async () => null,
			transitions: true
		});
		expect([...written.keys()]).toEqual([
			'beacon-screening/media/001_preshow.png',
			'beacon-screening/media/002_title.png',
			'beacon-screening/media/003_gfx_category-card.png',
			'beacon-screening/media/004_gfx_Pixel_entry-card.png',
			'beacon-screening/media/005_gfx_Pixel_media.png',
			'beacon-screening/media/005_gfx_Pixel_overlay.png',
			'beacon-screening/media/006_outro.png',
			'beacon-screening/timeline.fcpxml',
			'beacon-screening/run-sheet.txt',
			'beacon-screening/README.txt'
		]);
		expect(
			await (written.get('beacon-screening/media/005_gfx_Pixel_media.png') as Blob).text()
		).toBe('entry/Pixel/media');
	});
});
