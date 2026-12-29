const svg = (width: number, height: number, from: string, to: string, label: string) =>
	`data:image/svg+xml;utf8,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" fill="white" font-family="sans-serif" font-weight="700" font-size="${Math.round(height / 8)}" text-anchor="middle">${label}</text></svg>`
	)}`;

export const screeningQrFixture = `data:image/svg+xml;utf8,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" width="29" height="29" viewBox="0 0 29 29"><rect width="29" height="29" fill="white"/><path fill="black" d="M2 2h7v7H2zM20 2h7v7h-7zM2 20h7v7H2zM11 11h3v3h-3zM15 15h4v4h-4zM11 21h3v3h-3zM21 13h5v3h-5z"/></svg>'
)}`;

export const screeningLandscapeFixture = svg(1600, 900, '#4338ca', '#db2777', 'Landscape');
export const screeningPortraitFixture = svg(900, 1600, '#0f766e', '#7c3aed', 'Portrait');
export const screeningWideFixture = svg(3840, 800, '#b45309', '#1d4ed8', 'Very wide');

const LONG_TITLE =
	'The Unbearable Lightness of Being a Pixel in a World of Vectors, Part II: Revenge of the Dithering and the Return of the Palette';
const LONG_AUTHOR = 'xXx_SuperLongUsername_Demoscener_1987xXx';
const LONG_CATEGORY = 'Generative AI Photography and Illustration';

export const screeningEntryCardFixture = {
	eventName: 'Beacon 2026',
	entryId: 'DragonflyWind',
	title: 'Digital eye movement',
	author: 'DragonflyWind',
	categoryName: 'Freestyle Graphics',
	n: 1,
	total: 6,
	qr: screeningQrFixture,
	previewUrl: screeningLandscapeFixture
};

export const screeningLongEntryCardFixture = {
	...screeningEntryCardFixture,
	entryId: 'ProudJealousOyster',
	title: LONG_TITLE,
	author: LONG_AUTHOR,
	categoryName: LONG_CATEGORY,
	n: 14,
	total: 27,
	previewUrl: screeningPortraitFixture
};

export const screeningCategoryCardFixture = {
	eventName: 'Beacon 2026',
	categoryName: 'Freestyle Graphics',
	entryCount: 6
};

export const screeningLongCategoryCardFixture = {
	...screeningCategoryCardFixture,
	categoryName: LONG_CATEGORY,
	entryCount: 27
};

export const screeningSquareFixture = svg(900, 900, '#4338ca', '#db2777', 'Cover');
export const screeningChiptuneUrl = '/screening/chiptune.mp3';
