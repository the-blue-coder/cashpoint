import { redirect } from "@/lib/i18n";

const ProfilePage = async ({ params }: { params: Promise<{ locale: string }> }) => {
	const { locale } = await params;
	redirect({ href: "/settings/profile", locale });
};

export default ProfilePage;
