"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, locales, type TLocale } from "@/lib/i18n";

const useLocaleToggle = () => {
	const router = useRouter();
	const pathname = usePathname();
	const t = useTranslations("common.locale");
	const currentLocale = useLocale() as TLocale;
	const [isPending, startTransition] = useTransition();

	const localeOptions: { value: TLocale; label: string }[] = locales.map((value) => ({
		label: t(value),
		value,
	}));

	const handleChange = (value: string) => {
		if (value !== "en" && value !== "fr") {
			return;
		}
		if (value === currentLocale) {
			return;
		}
		startTransition(() => {
			router.replace(pathname, { locale: value });
		});
	};

	return {
		currentLocale,
		isPending,
		localeOptions,
		handleChange,
	};
};

export default useLocaleToggle;
