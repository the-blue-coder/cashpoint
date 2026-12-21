import { redirect } from "@/lib/i18n";

const OperatorsPage = async ({ params }: { params: Promise<{ locale: string }> }) => {
	const { locale } = await params;
	redirect({ href: "/settings/operators", locale });
};

export default OperatorsPage;
