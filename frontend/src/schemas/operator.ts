import { z } from "zod";

export const operatorSchema = z.object({
	code: z.string().min(1, "Code is required.").transform((v) => v.toUpperCase()),
	name: z.string().min(1, "Name is required."),
});

export type TOperatorFormData = z.infer<typeof operatorSchema>;
