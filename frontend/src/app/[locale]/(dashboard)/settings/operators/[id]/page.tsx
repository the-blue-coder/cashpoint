"use client";

import { use } from "react";
import OperatorForm from "@/app/[locale]/(dashboard)/operators/components/OperatorForm";

const EditOperatorPage: React.FC<TEditOperatorPageProps> = ({ params }) => {
	const { id } = use(params);

	return <OperatorForm operatorId={id} />;
};

type TEditOperatorPageProps = {
	params: Promise<{ id: string }>;
};

export default EditOperatorPage;
