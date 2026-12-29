const WIDTH = 1920;
const HEIGHT = 1080;

export function blobToDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}

async function urlToDataUrl(url: string) {
	if (url.startsWith('data:')) return url;
	return blobToDataUrl(await (await fetch(url)).blob());
}

function readRules(sheet: CSSStyleSheet): CSSRuleList | null {
	try {
		return sheet.cssRules;
	} catch {
		return null;
	}
}

function visitSheet(sheet: CSSStyleSheet, rules: CSSFontFaceRule[]) {
	const cssRules = readRules(sheet);
	if (!cssRules) return;
	for (const rule of cssRules) {
		if (rule instanceof CSSFontFaceRule) rules.push(rule);
		else if (rule instanceof CSSImportRule && rule.styleSheet) visitSheet(rule.styleSheet, rules);
	}
}

async function inlineFontFaceUrls(rule: CSSFontFaceRule): Promise<string> {
	const base = rule.parentStyleSheet?.href ?? location.href;
	let text = rule.cssText;
	for (const match of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
		if (match[1].startsWith('data:')) continue;
		try {
			const data = await urlToDataUrl(new URL(match[1], base).href);
			text = text.replace(match[0], `url("${data}")`);
		} catch {
			return '';
		}
	}
	return text;
}

export async function collectFontCss(): Promise<string> {
	const rules: CSSFontFaceRule[] = [];
	for (const sheet of document.styleSheets) visitSheet(sheet, rules);
	const css = await Promise.all(rules.map(inlineFontFaceUrls));
	return css.join('\n');
}

function copyComputedStyle(source: Element, clone: Element) {
	const computed = getComputedStyle(source);
	const style = (clone as HTMLElement).style;
	for (const name of computed) {
		style.setProperty(name, computed.getPropertyValue(name), computed.getPropertyPriority(name));
	}
}

async function inlineImage(source: HTMLImageElement, clone: HTMLImageElement) {
	await source.decode().catch(() => {});
	clone.src = await urlToDataUrl(source.currentSrc || source.src);
	clone.removeAttribute('srcset');
}

async function inlineTree(source: Element, clone: Element) {
	copyComputedStyle(source, clone);
	if (source instanceof HTMLImageElement && clone instanceof HTMLImageElement) {
		await inlineImage(source, clone);
	}
	const sourceChildren = [...source.children];
	const cloneChildren = [...clone.children];
	await Promise.all(sourceChildren.map((child, i) => inlineTree(child, cloneChildren[i])));
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error('The card could not be rasterized'));
		image.src = src;
	});
}

export async function domToPng(node: HTMLElement, fontCss: string): Promise<Blob> {
	const clone = node.cloneNode(true) as HTMLElement;
	await inlineTree(node, clone);
	clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
	const markup = new XMLSerializer().serializeToString(clone);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><defs><style><![CDATA[${fontCss}]]></style></defs><foreignObject x="0" y="0" width="${WIDTH}" height="${HEIGHT}">${markup}</foreignObject></svg>`;
	const image = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
	const canvas = document.createElement('canvas');
	canvas.width = WIDTH;
	canvas.height = HEIGHT;
	canvas.getContext('2d')?.drawImage(image, 0, 0, WIDTH, HEIGHT);
	return new Promise((resolve, reject) =>
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))),
			'image/png'
		)
	);
}
