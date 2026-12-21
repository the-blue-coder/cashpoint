"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import { transactionSchema, type TTransactionFormData } from "@/schemas/transaction";
import type { TOperator } from "@/types/operator";
import type { TTransactionType } from "@/types/transaction";

const useTransactionForm = ({ defaultValues }: TUseTransactionFormProps = {}) => {
	const tForm = useTranslations("transactions.form");
	const tTypes = useTranslations("transactions.types");
	const { getToken, isSignedIn } = useAuth();

	const {
		control,
		formState: { errors, isSubmitting },
		handleSubmit,
		register,
		reset,
	} = useForm<TTransactionFormData, any, TTransactionFormData>({
		resolver: zodResolver(transactionSchema),
		defaultValues,
	});

	const watchedType = useWatch({ control, name: "type" });
	const showCommission = watchedType === "WITHDRAWAL" || watchedType === "TRANSFER";
	const showOperator = watchedType !== "PROVISIONING" && watchedType !== "PERSONAL_WITHDRAWAL";

	const { data: operatorsData, isLoading: isLoadingOperators } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const operators = operatorsData?.member ?? [];

	const typeOptions: { label: string; value: TTransactionType }[] = [
		{ label: tTypes("withdrawal"), value: "WITHDRAWAL" },
		{ label: tTypes("transfer"), value: "TRANSFER" },
		{ label: tTypes("deposit"), value: "DEPOSIT" },
		{ label: tTypes("provisioning"), value: "PROVISIONING" },
		{ label: tTypes("personalWithdrawal"), value: "PERSONAL_WITHDRAWAL" },
	];

	const formLabels = {
		amount: tForm("amountLabel"),
		amountPlaceholder: tForm("amountPlaceholder"),
		commission: tForm("commissionLabel"),
		commissionPlaceholder: tForm("commissionPlaceholder"),
		note: tForm("noteLabel"),
		notePlaceholder: tForm("notePlaceholder"),
		operator: tForm("operatorLabel"),
		selectOperator: tForm("selectOperator"),
		selectType: tForm("selectType"),
		type: tForm("typeLabel"),
	};

	return {
		control,
		errors,
		formLabels,
		isLoadingOperators,
		isSubmitting,
		operators,
		showCommission,
		showOperator,
		typeOptions,
		handleSubmit,
		register,
		reset,
	};
};

type TUseTransactionFormProps = {
	defaultValues?: Partial<TTransactionFormData>;
};

export default useTransactionForm;
