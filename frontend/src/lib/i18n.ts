import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";
import { getRequestConfig } from "next-intl/server";
import { locales, defaultLocale, type TLocale } from "@/configs/i18n";

export { locales, defaultLocale, type TLocale };

export const routing = defineRouting({
	locales,
	defaultLocale,
	localePrefix: "always",
});

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);

export default getRequestConfig(async ({ requestLocale }) => {
	const requested = await requestLocale;
	const locale = (locales as readonly string[]).includes(requested ?? "")
		? (requested as TLocale)
		: defaultLocale;

	return {
		locale,
		messages: (await import(`../i18n/${locale}.json`)).default,
	};
});
