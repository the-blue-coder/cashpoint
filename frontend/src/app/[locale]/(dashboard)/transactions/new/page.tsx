"use client";

import useNewTransactionPage from "./hooks/useNewTransactionPage";
import TransactionForm from "../components/TransactionForm";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { ArrowLeft } from "lucide-react";

const NewTransactionPage: React.FC = () => {
	const {
		control,
		errors,
		isDisabled,
		isLoading,
		isLoadingOperators,
		labels,
		operators,
		showCommission,
		showOperator,
		submitError,
		titleLabel,
		typeOptions,
		handleBack,
		onSubmit,
		register,
	} = useNewTransactionPage();

	if (isLoading) {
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

			<TransactionForm
				control={control}
				errors={errors}
				isDisabled={isDisabled}
				isLoadingOperators={isLoadingOperators}
				labels={labels}
				operators={operators}
				showCommission={showCommission}
				showOperator={showOperator}
				submitError={submitError}
				typeOptions={typeOptions}
				handleBack={handleBack}
				onSubmit={onSubmit}
				register={register}
			/>
		</div>
	);
};

export default NewTransactionPage;
