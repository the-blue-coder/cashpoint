import { z } from "zod";

export const initialBalanceSchema = z.record(
	z.string(),
	z.number().min(0, "Amount must be greater than or equal to 0.")
);

export type TInitialBalanceFormData = z.infer<typeof initialBalanceSchema>;
