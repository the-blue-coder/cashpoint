import { getTranslations } from "next-intl/server";

export const generateMetadata = async () => {
	const t = await getTranslations("nav");
	return { title: t("transactions") };
};

const TransactionsSectionLayout: React.FC<TTransactionsSectionLayoutProps> = ({ children }) => {
	return children;
};

type TTransactionsSectionLayoutProps = {
	children: React.ReactNode;
};

export default TransactionsSectionLayout;
