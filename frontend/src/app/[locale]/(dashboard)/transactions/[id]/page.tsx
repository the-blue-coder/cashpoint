"use client";

import { use } from "react";
import useEditTransactionPage from "./hooks/useEditTransactionPage";
import EditTransactionFormContainer from "./components/EditTransactionFormContainer";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { ArrowLeft } from "lucide-react";

const EditTransactionPage: React.FC<TEditTransactionPageProps> = ({ params }) => {
	const { id } = use(params);
	const { backToListLabel, isLoading, submitLabel, titleLabel, transaction, handleBack, mutateAsync } = useEditTransactionPage({ id });

	if (isLoading || !transaction) {
		return (
			<div className="flex items-center justify-center py-20">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-4">
				<button type="button" onClick={handleBack} className="cursor-pointer text-muted-foreground hover:text-foreground">
					<ArrowLeft size={20} />
				</button>
				<h1 className="text-2xl font-semibold">{titleLabel}</h1>
			</div>

			<EditTransactionFormContainer
				backToListLabel={backToListLabel}
				submitLabel={submitLabel}
				transaction={transaction}
				mutateAsync={mutateAsync}
			/>
		</div>
	);
};

type TEditTransactionPageProps = {
	params: Promise<{ id: string }>;
};

export default EditTransactionPage;
