import { describe, expect, it } from 'vitest';
import {
	AUDIO_STAND_IN_URL,
	isPreviewMissing,
	isPreviewRequired,
	previewUrlOrStandIn
} from './preview';

describe('isPreviewRequired', () => {
	it('lets only audio Categories leave the Preview out', () => {
		expect(isPreviewRequired('audio')).toBe(false);
		expect(isPreviewRequired('image')).toBe(true);
		expect(isPreviewRequired('video')).toBe(true);
		expect(isPreviewRequired('archive')).toBe(true);
	});
});

describe('previewUrlOrStandIn', () => {
	it("returns the Entry's own Preview when it has one", () => {
		expect(previewUrlOrStandIn({ preview: { url: '/files/cover.png' } })).toBe('/files/cover.png');
	});

	it('falls back to the shared stand-in when the Preview is missing', () => {
		expect(previewUrlOrStandIn({ preview: null })).toBe(AUDIO_STAND_IN_URL);
		expect(previewUrlOrStandIn({})).toBe(AUDIO_STAND_IN_URL);
	});
});

describe('isPreviewMissing', () => {
	it('flags a missing Preview only where one is required', () => {
		expect(isPreviewMissing(undefined, 'image')).toBe(true);
		expect(isPreviewMissing(undefined, 'audio')).toBe(false);
		expect(isPreviewMissing(crypto.randomUUID(), 'image')).toBe(false);
	});
});
