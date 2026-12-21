"use client";

import { useEffect } from "react";
import useProfilePage from "@/app/[locale]/(dashboard)/profile/hooks/useProfilePage";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ProfilePage: React.FC = () => {
	const {
		emailLabel,
		emailValue,
		errors,
		isLoading,
		isSubmitting,
		languageLabel,
		localeOptions,
		localeValue,
		submitError,
		submitLabel,
		successMessage,
		titleLabel,
		user,
		handleLocaleChange,
		onSubmit,
		populateForm,
	} = useProfilePage();

	// Populate form fields when user data arrives
	useEffect(() => {
		if (user) {
			populateForm(user);
		}
	}, [user, populateForm]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-20">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<h1 className="text-2xl font-semibold">{titleLabel}</h1>

			<div className="max-w-lg">
				<form onSubmit={onSubmit} className="space-y-4">
					<div className="space-y-1.5">
						<Label htmlFor="email">{emailLabel}</Label>
						<Input id="email" type="email" value={emailValue} readOnly disabled className="bg-muted" />
					</div>

					<div className="space-y-1.5">
						<Label>{languageLabel}</Label>
						<Select value={localeValue} onValueChange={handleLocaleChange} disabled={isSubmitting}>
							<SelectTrigger className="w-full cursor-pointer">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{localeOptions.map((opt) => (
									<SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
										{opt.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{errors.locale && <p className="text-sm text-destructive">{errors.locale.message}</p>}
					</div>

					{submitError && <p className="text-sm text-destructive">{submitError}</p>}
					{successMessage && <p className="text-sm text-green-600">{successMessage}</p>}

					<Button type="submit" disabled={isSubmitting} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
						{submitLabel}
					</Button>
				</form>
			</div>
		</div>
	);
};

export default ProfilePage;
