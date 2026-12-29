import { db } from '#lib/server/db';
import { tickets, users } from '#lib/server/db/schema';
import { hashPassword } from '#lib/server/utils';
import { eq } from 'drizzle-orm';

export async function deleteDisposableUser(email: string) {
	const user = await db.query.users.findFirst({ where: eq(users.email, email) });
	if (user) {
		await db.delete(tickets).where(eq(tickets.userId, user.id));
		await db.delete(users).where(eq(users.id, user.id));
	}
}

export async function createDisposableUser(email: string, username: string) {
	await deleteDisposableUser(email);
	await db.insert(users).values({
		email,
		username,
		password: await hashPassword('password'),
		emailVerifiedAt: new Date()
	});
}
