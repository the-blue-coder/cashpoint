"use client";

import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth, useUser } from "@clerk/nextjs";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/lib/i18n";
import api from "@/lib/api";
import { type TLocale } from "@/lib/i18n";
import { profileSchema, type TProfileFormData } from "@/schemas/profile";

const useProfilePage = () => {
	const { getToken, isSignedIn } = useAuth();
	const { user: clerkUser } = useUser();
	const t = useTranslations("profile");
	const tCommon = useTranslations("common");
	const currentLocale = useLocale() as TLocale;
	const router = useRouter();
	const pathname = usePathname();

	const queryClient = useQueryClient();

	const [isReloading, setIsReloading] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	const {
		formState: { errors, isSubmitting },
		handleSubmit,
		reset,
		setValue,
		watch,
	} = useForm<TProfileFormData>({
		defaultValues: {
			locale: currentLocale,
		},
		resolver: zodResolver(profileSchema),
	});

	const { data: user, isLoading: isLoadingUser } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["me"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<TMeResponse>(`/api/me`, token ?? undefined);
		},
	});

	const populateForm = useCallback(
		(data: TMeResponse) => {
			const safeLocale: TLocale = data.locale === "en" || data.locale === "fr" ? data.locale : currentLocale;
			reset({
				locale: safeLocale,
			});
		},
		[currentLocale, reset]
	);

	const { mutateAsync } = useMutation({
		mutationFn: async (data: TProfileFormData) => {
			const token = await getToken();
			return api.patch(`/api/me`, data, token ?? undefined);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["me"] });
		},
	});

	const localeValue = watch("locale");

	const emailLabel = t("fields.email");
	const emailValue = clerkUser?.primaryEmailAddress?.emailAddress ?? "";
	const languageLabel = t("fields.language");
	const submitLabel = t("submit");
	const successLabel = t("successMessage");
	const titleLabel = t("title");

	const localeOptions: { value: TLocale; label: string }[] = [
		{ label: t("languages.en"), value: "en" },
		{ label: t("languages.fr"), value: "fr" },
	];

	const handleLocaleChange = (value: string) => {
		if (value === "en" || value === "fr") {
			setValue("locale", value, { shouldValidate: true });
		}
	};

	const onSubmit = handleSubmit(async (data) => {
		setSubmitError(null);
		setSuccessMessage(null);
		const localeChanged = data.locale !== user?.locale;
		try {
			await mutateAsync(data);
			if (localeChanged) {
				setIsReloading(true);
				router.replace(pathname, { locale: data.locale });
				return;
			}
			setSuccessMessage(successLabel);
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : tCommon("error"));
		}
	});

	return {
		emailLabel,
		emailValue,
		errors,
		isLoading: isLoadingUser || isReloading,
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
	};
};

type TMeResponse = {
	email: string;
	id: string;
	locale: string;
};

export default useProfilePage;
