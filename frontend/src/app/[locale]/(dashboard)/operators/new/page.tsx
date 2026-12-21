import { redirect } from "@/lib/i18n";

const NewOperatorPage = async ({ params }: { params: Promise<{ locale: string }> }) => {
	const { locale } = await params;
	redirect({ href: "/settings/operators/new", locale });
};

export default NewOperatorPage;
