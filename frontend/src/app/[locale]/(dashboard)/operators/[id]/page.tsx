import { redirect } from "@/lib/i18n";

const EditOperatorPage = async ({ params }: TEditOperatorPageProps) => {
	const { id, locale } = await params;
	redirect({ href: `/settings/operators/${id}`, locale });
};

type TEditOperatorPageProps = {
	params: Promise<{ id: string; locale: string }>;
};

export default EditOperatorPage;
