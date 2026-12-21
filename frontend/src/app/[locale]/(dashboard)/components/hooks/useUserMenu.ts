"use client";

import { useClerk } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import { useUser } from "@/hooks/useAuth";

const useUserMenu = ({ locale }: TUseUserMenuProps) => {
	const { user } = useUser();
	const { signOut } = useClerk();
	const t = useTranslations("nav");

	const email = user?.primaryEmailAddress?.emailAddress ?? "";
	const signOutLabel = t("signOut");

	const handleSignOut = async () => {
		await signOut({ redirectUrl: `/${locale}` });
	};

	return { email, signOutLabel, handleSignOut };
};

type TUseUserMenuProps = {
	locale: string;
};

export default useUserMenu;
