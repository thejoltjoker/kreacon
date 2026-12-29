import type { UserWithoutPassword } from '#lib/server/db/schema/user';

const timestamps = {
	createdAt: new Date('2025-01-15T10:00:00Z'),
	updatedAt: new Date('2025-01-15T10:00:00Z')
};

type FixtureUser = UserWithoutPassword & { avatar: { url: string } | null };

export const userFixture: FixtureUser = {
	id: '00000000-0000-4000-8000-000000000001',
	username: 'pixelpilot',
	email: 'pixelpilot@example.com',
	emailVerifiedAt: new Date('2025-01-15T10:05:00Z'),
	role: 'user',
	avatarId: null,
	avatar: null,
	status: 'active',
	...timestamps
};

export const adminFixture: FixtureUser = {
	...userFixture,
	id: '00000000-0000-4000-8000-000000000002',
	username: 'eventadmin',
	email: 'eventadmin@example.com',
	role: 'admin'
};
