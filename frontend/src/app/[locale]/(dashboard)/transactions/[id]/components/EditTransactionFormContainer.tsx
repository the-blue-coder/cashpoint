"use client";

import useEditTransactionFormContainer from "./hooks/useEditTransactionFormContainer";
import TransactionForm from "../../components/TransactionForm";
import type { TTransaction } from "@/types/transaction";
import type { TTransactionFormData } from "@/schemas/transaction";

const EditTransactionFormContainer: React.FC<TEditTransactionFormContainerProps> = ({ backToListLabel, submitLabel, transaction, mutateAsync }) => {
	const { control, errors, isDisabled, isLoadingOperators, labels, operators, showCommission, showOperator, submitError, typeOptions, handleBack, onSubmit, register } =
		useEditTransactionFormContainer({ backToListLabel, submitLabel, transaction, mutateAsync });

	return (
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
	);
};

type TEditTransactionFormContainerProps = {
	backToListLabel: string;
	submitLabel: string;
	transaction: TTransaction;
	mutateAsync: (data: TTransactionFormData) => Promise<unknown>;
};

export default EditTransactionFormContainer;
