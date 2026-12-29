import { loginSchema } from '#lib/schemas/loginSchema';
import { defaults } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';

export const loginFormFixture = defaults(zod4(loginSchema));
