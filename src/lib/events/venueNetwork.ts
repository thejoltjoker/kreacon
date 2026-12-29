function parseIpv4(ip: string): number | null {
	const parts = ip.split('.');
	if (parts.length !== 4) return null;
	let value = 0;
	for (const part of parts) {
		if (!/^\d{1,3}$/.test(part)) return null;
		const octet = Number(part);
		if (octet > 255) return null;
		value = value * 256 + octet;
	}
	return value;
}

function parseCidr(cidr: string): { base: number; bits: number } | null {
	const [address, prefix, ...rest] = cidr.split('/');
	if (rest.length > 0 || prefix == null || !/^\d{1,2}$/.test(prefix)) return null;
	const bits = Number(prefix);
	const base = parseIpv4(address);
	if (base == null || bits > 32) return null;
	return { base, bits };
}

export function isValidIpv4Cidr(value: string): boolean {
	return parseCidr(value) != null;
}

export function isOnVenueNetwork(ip: string, cidrs: readonly string[]): boolean {
	const address = parseIpv4(ip);
	if (address == null) return false;
	return cidrs.some((cidr) => {
		const parsed = parseCidr(cidr);
		if (parsed == null) return false;
		const size = 2 ** (32 - parsed.bits);
		return Math.floor(address / size) === Math.floor(parsed.base / size);
	});
}
