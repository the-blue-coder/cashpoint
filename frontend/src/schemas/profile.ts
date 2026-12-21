import { z } from "zod";

export const profileSchema = z.object({
	locale: z.enum(["en", "fr"]),
});

export type TProfileFormData = z.infer<typeof profileSchema>;
