"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n";
import useTransactionForm from "@/app/[locale]/(dashboard)/transactions/hooks/useTransactionForm";
import type { TTransaction } from "@/types/transaction";
import type { TTransactionFormData } from "@/schemas/transaction";

const useEditTransactionFormContainer = ({ backToListLabel, submitLabel, transaction, mutateAsync }: TUseEditTransactionFormContainerProps) => {
	const router = useRouter();
	const [isNavigating, setIsNavigating] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const defaultValues = {
		amount: transaction.amount,
		commission: transaction.commission ?? undefined,
		note: transaction.note ?? undefined,
		operator: transaction.operator?.id,
		type: transaction.type,
	};

	const { control, errors, formLabels, handleSubmit, isLoadingOperators, isSubmitting, operators, register, showCommission, showOperator, typeOptions } =
		useTransactionForm({ defaultValues });

	const isDisabled = isNavigating || isSubmitting;

	const labels = {
		...formLabels,
		backToList: backToListLabel,
		submit: submitLabel,
	};

	const handleBack = () => {
		router.push("/transactions");
	};

	const onSubmit = handleSubmit(async (data) => {
		setSubmitError(null);
		try {
			await mutateAsync(data);
			setIsNavigating(true);
			router.push("/transactions");
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : "An unexpected error occurred.");
		}
	});

	return {
		control,
		errors,
		isDisabled,
		isLoadingOperators,
		labels,
		operators,
		showCommission,
		showOperator,
		submitError,
		typeOptions,
		handleBack,
		onSubmit,
		register,
	};
};

type TUseEditTransactionFormContainerProps = {
	backToListLabel: string;
	submitLabel: string;
	transaction: TTransaction;
	mutateAsync: (data: TTransactionFormData) => Promise<unknown>;
};

export default useEditTransactionFormContainer;
