"use client";

import { usePathname } from "@/lib/i18n";
import { useTranslations } from "next-intl";

const useSettingsLayout = () => {
	const pathname = usePathname();
	const t = useTranslations("nav");

	const navItems = [
		{ href: "/settings/operators", label: t("operators") },
		{ href: "/settings/profile", label: t("profile") },
		{ href: "/settings/initial-balance", label: t("initialBalance") },
	];

	const isNavActive = (href: string) => pathname.startsWith(href);

	return { navItems, isNavActive };
};

export default useSettingsLayout;
