"use client";

import { useCallback, useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeftRight, LayoutDashboard } from "lucide-react";
import { usePathname } from "@/lib/i18n";

const useDashboardLayout = (initialCollapsed: boolean) => {
	const pathname = usePathname();
	const t = useTranslations("nav");
	const locale = useLocale();
	const { signOut } = useClerk();

	const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(initialCollapsed);

	const collapseLabel = t("collapse");
	const expandLabel = t("expand");
	const showExpanded = !isSidebarCollapsed;
	const navItems = [
		{ href: "/dashboard", icon: LayoutDashboard, label: t("dashboard") },
		{ href: "/transactions", icon: ArrowLeftRight, label: t("transactions") },
	];
	const settingsHref = "/settings";
	const settingsLabel = t("settings");
	const signOutLabel = t("signOut");

	const handleSignOut = useCallback(() => {
		signOut({ redirectUrl: `/${locale}` });
	}, [locale, signOut]);

	const isNavActive = useCallback(
		(href: string) => {
			if (href === "/dashboard") {
				return pathname === "/dashboard";
			}
			return pathname.startsWith(href);
		},
		[pathname]
	);

	const toggleSidebar = useCallback(() => {
		setIsSidebarCollapsed((prev) => {
			const next = !prev;
			document.cookie = `sidebar-collapsed=${next ? "1" : ""}; path=/; max-age=${60 * 60 * 24 * 365}`;
			return next;
		});
	}, []);

	return {
		collapseLabel,
		expandLabel,
		isSidebarCollapsed,
		navItems,
		settingsHref,
		settingsLabel,
		showExpanded,
		signOutLabel,
		handleSignOut,
		isNavActive,
		toggleSidebar,
	};
};

export default useDashboardLayout;
