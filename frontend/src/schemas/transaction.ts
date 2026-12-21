import { z } from "zod";

export const transactionSchema = z
	.object({
		amount: z.number().int().positive("Amount must be a positive integer."),
		commission: z.number().int().positive().optional(),
		note: z.string().optional(),
		operator: z.string().optional(),
		type: z.enum(["DEPOSIT", "PERSONAL_WITHDRAWAL", "PROVISIONING", "TRANSFER", "WITHDRAWAL"]),
	})
	.superRefine((data, ctx) => {
		if (data.type === "WITHDRAWAL" || data.type === "TRANSFER") {
			if (!data.commission || data.commission <= 0) {
				ctx.addIssue({
					code: "custom",
					path: ["commission"],
					message: "Commission is required.",
				});
			}
		}

		if (data.type === "DEPOSIT" || data.type === "WITHDRAWAL" || data.type === "TRANSFER") {
			if (!data.operator) {
				ctx.addIssue({
					code: "custom",
					path: ["operator"],
					message: "Operator is required.",
				});
			}
		}
	});

export type TTransactionFormData = z.infer<typeof transactionSchema>;
