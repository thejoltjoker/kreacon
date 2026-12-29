import { describe, expect, it } from 'vitest';
import { isOnVenueNetwork, isValidIpv4Cidr } from './venueNetwork';

describe('isOnVenueNetwork', () => {
	const cidrs = ['158.174.191.112/29'];

	it('matches addresses inside the CIDR, including its edges', () => {
		expect(isOnVenueNetwork('158.174.191.112', cidrs)).toBe(true);
		expect(isOnVenueNetwork('158.174.191.115', cidrs)).toBe(true);
		expect(isOnVenueNetwork('158.174.191.119', cidrs)).toBe(true);
	});

	it('rejects addresses outside the CIDR', () => {
		expect(isOnVenueNetwork('158.174.191.111', cidrs)).toBe(false);
		expect(isOnVenueNetwork('158.174.191.120', cidrs)).toBe(false);
	});

	it('matches a /32 and any of several CIDRs', () => {
		expect(isOnVenueNetwork('10.0.0.5', ['192.168.1.1/32', '10.0.0.5/32'])).toBe(true);
		expect(isOnVenueNetwork('10.0.0.6', ['10.0.0.5/32'])).toBe(false);
	});

	it('treats /0 as everything and an empty list as nothing', () => {
		expect(isOnVenueNetwork('8.8.8.8', ['0.0.0.0/0'])).toBe(true);
		expect(isOnVenueNetwork('8.8.8.8', [])).toBe(false);
	});

	it('returns false for invalid or IPv6 input', () => {
		expect(isOnVenueNetwork('', cidrs)).toBe(false);
		expect(isOnVenueNetwork('not an ip', cidrs)).toBe(false);
		expect(isOnVenueNetwork('256.1.1.1', ['0.0.0.0/0'])).toBe(false);
		expect(isOnVenueNetwork('::1', ['0.0.0.0/0'])).toBe(false);
		expect(isOnVenueNetwork('158.174.191.113', ['garbage', '158.174.191.112/33'])).toBe(false);
	});

	it('ignores invalid CIDRs but still matches valid ones', () => {
		expect(isOnVenueNetwork('158.174.191.113', ['garbage', ...cidrs])).toBe(true);
	});
});

describe('isValidIpv4Cidr', () => {
	it('accepts IPv4 CIDRs', () => {
		expect(isValidIpv4Cidr('158.174.191.112/29')).toBe(true);
		expect(isValidIpv4Cidr('1.2.3.4/32')).toBe(true);
	});

	it('rejects everything else', () => {
		for (const value of [
			'1.2.3.4',
			'1.2.3.4/33',
			'1.2.3/24',
			'1.2.3.256/24',
			'::1/64',
			'',
			'1.2.3.4/-1',
			'1.2.3.4/2x'
		]) {
			expect(isValidIpv4Cidr(value)).toBe(false);
		}
	});
});
