export const MediaTypes = ['image', 'video', 'audio', 'archive'] as const;

export const MimeTypeMap = {
	image: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
	video: ['video/mp4', 'video/quicktime'],
	audio: ['audio/mpeg', 'audio/wav'],
	archive: ['application/zip', 'application/x-7z-compressed', 'application/x-rar-compressed']
} as const;

export const ExtensionMap = {
	image: ['gif', 'jpeg', 'jpg', 'png', 'webp'],
	video: ['mp4', 'mov'],
	audio: ['mp3', 'wav'],
	archive: ['zip', '7z', 'rar']
} as const;

export type MediaType = (typeof MediaTypes)[number];
export type MimeType = (typeof MimeTypeMap)[MediaType][number];
