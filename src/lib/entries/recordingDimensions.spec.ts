import { describe, expect, it } from 'vitest';
import { checkRecordingDimensions } from './recordingDimensions';

describe('checkRecordingDimensions', () => {
	it('accepts up to 1920x1080', () => {
		expect(checkRecordingDimensions({ width: 1920, height: 1080 })).toBeNull();
		expect(checkRecordingDimensions({ width: 1280, height: 720 })).toBeNull();
	});

	it('rejects anything wider or taller', () => {
		expect(checkRecordingDimensions({ width: 1921, height: 1080 })).toMatch(/1920/);
		expect(checkRecordingDimensions({ width: 1920, height: 1081 })).toMatch(/1080/);
		expect(checkRecordingDimensions({ width: 3840, height: 2160 })).not.toBeNull();
	});
});
