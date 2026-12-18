import type { Account } from '#lib/server/db/schema/account';
import { registerUserSchema, updateUserSchema } from '#lib/schemas/user';
import type { SuperFormMessage } from '#lib/types/SuperFormMessage';
import { defaults } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { z } from 'zod/v4';

type LinkedAccount = Pick<Account, 'provider' | 'providerAccountId'>;

export const profileAccountFixture: LinkedAccount = {
	provider: 'discord',
	providerAccountId: '184729384710293847'
};

export const profileAccountFixtures: LinkedAccount[] = [
	profileAccountFixture,
	{ provider: 'github', providerAccountId: '4829103' },
	{ provider: 'google', providerAccountId: '109283746501928374650' }
];

export const profileTicketFixture = {
	id: '00000000-0000-4000-8000-0000000000a1',
	code: 'KRC-2025-0001',
	event: { id: '00000000-0000-4000-8000-0000000000e1', name: 'Kreacon 2025' }
};

export const profileTicketFixtures = [
	profileTicketFixture,
	{
		id: '00000000-0000-4000-8000-0000000000a2',
		code: 'KRC-2025-0002',
		event: { id: '00000000-0000-4000-8000-0000000000e2', name: 'Kreacon Winter Showcase' }
	}
];

export const profileUserFixture = {
	username: 'pixelpilot',
	emailVerifiedAt: new Date('2025-01-15T10:05:00Z') as Date | null,
	avatar: null as { url: string } | null,
	role: 'user' as const,
	createdAt: new Date('2025-01-15T10:00:00Z')
};

const ticketFormSchema = z.object({ id: z.string().min(1).max(255) });

export const ticketFormFixture = defaults<{ id: string }, SuperFormMessage>(zod4(ticketFormSchema));

export const userFormFixture = defaults(
	{ username: 'pixelpilot', email: 'pixelpilot@example.com', avatarId: null },
	zod4(updateUserSchema)
);

export const registerFormFixture = defaults(zod4(registerUserSchema));
