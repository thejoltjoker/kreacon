import { z } from 'zod/v4';

const seconds = z.coerce.number().min(0.5).max(600);

const screeningFormSchema = z.object({
	categoryOrder: z.array(z.coerce.number().int().positive()),
	seed: z.coerce.number().int().min(0).max(2147483647),
	locked: z.enum(['true', 'false']).transform((value) => value === 'true'),
	categoryCardSeconds: seconds,
	entryCardSeconds: seconds,
	stillSeconds: seconds
});

export function parseScreeningForm(formData: FormData) {
	return screeningFormSchema.safeParse({
		categoryOrder: formData.getAll('categoryOrder'),
		seed: formData.get('seed'),
		locked: formData.get('locked'),
		categoryCardSeconds: formData.get('categoryCardSeconds'),
		entryCardSeconds: formData.get('entryCardSeconds'),
		stillSeconds: formData.get('stillSeconds')
	});
}
