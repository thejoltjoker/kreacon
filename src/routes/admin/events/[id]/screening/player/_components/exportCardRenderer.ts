import { mount, unmount } from 'svelte';
import { collectFontCss, domToPng } from '#lib/screening/export/domToPng';
import type { CardSpec } from '#lib/screening/export/exportLayout';
import ExportCard from './ExportCard.svelte';

type RendererOptions = {
	eventName: string;
	tagline: string;
	qr: string;
	previewDataUrl: (key: string) => Promise<string>;
};

export async function createCardRenderer(options: RendererOptions) {
	const fontCss = await collectFontCss();
	let warm = false;

	return async function renderCard(card: CardSpec): Promise<Blob> {
		const host = document.createElement('div');
		host.style.cssText = 'position:fixed;left:-10000px;top:0;width:1920px;height:1080px;';
		document.body.append(host);
		const previewUrl =
			card.kind === 'entry-card' ? await options.previewDataUrl(card.previewKey) : '';
		const component = mount(ExportCard, {
			target: host,
			props: {
				card,
				eventName: options.eventName,
				tagline: options.tagline,
				qr: options.qr,
				previewUrl
			}
		});
		try {
			await document.fonts.ready;
			const node = host.firstElementChild as HTMLElement;
			if (!warm) {
				await domToPng(node, fontCss);
				warm = true;
			}
			return await domToPng(node, fontCss);
		} finally {
			await unmount(component);
			host.remove();
		}
	};
}
