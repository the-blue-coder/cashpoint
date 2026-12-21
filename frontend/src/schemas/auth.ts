import { z } from "zod";

export const loginSchema = z.object({
	email: z.string().email("Invalid email address."),
	password: z.string().min(1, "Password is required."),
});

export const registerSchema = z.object({
	email: z.string().email("Invalid email address."),
	password: z.string().min(8, "Password must be at least 8 characters."),
});

export const forgotPasswordSchema = z.object({
	email: z.string().email("Invalid email address."),
});

export const resetPasswordSchema = z
	.object({
		password: z.string().min(8, "Password must be at least 8 characters."),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match.",
		path: ["confirmPassword"],
	});

export type TLoginForm = z.infer<typeof loginSchema>;
export type TRegisterForm = z.infer<typeof registerSchema>;
export type TForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
export type TResetPasswordForm = z.infer<typeof resetPasswordSchema>;
