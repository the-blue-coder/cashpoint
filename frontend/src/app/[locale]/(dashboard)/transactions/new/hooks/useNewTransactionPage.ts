"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@/lib/i18n";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import useTransactionForm from "@/app/[locale]/(dashboard)/transactions/hooks/useTransactionForm";
import type { TTransactionFormData } from "@/schemas/transaction";

const useNewTransactionPage = () => {
	const { getToken, isLoaded } = useAuth();
	const router = useRouter();
	const t = useTranslations("transactions.new");
	const queryClient = useQueryClient();

	const [isNavigating, setIsNavigating] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { control, errors, formLabels, handleSubmit, isLoadingOperators, isSubmitting, operators, register, showCommission, showOperator, typeOptions } =
		useTransactionForm();

	const { mutateAsync } = useMutation({
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["transactions"] });
		},
		mutationFn: async (data: TTransactionFormData) => {
			const payload: Record<string, unknown> = {
				amount: data.amount,
				note: data.note,
				type: data.type,
			};

			if (showOperator && data.operator) {
				payload.operator = `/api/operators/${data.operator}`;
			}

			if (showCommission && data.commission) {
				payload.commission = data.commission;
			}

			const token = await getToken();
			return api.post("/api/transactions", payload, token ?? undefined);
		},
	});

	const isLoading = !isLoaded || isLoadingOperators;
	const isDisabled = isNavigating || isSubmitting;

	const labels = {
		...formLabels,
		backToList: t("backToList"),
		submit: t("submit"),
	};

	const titleLabel = t("title");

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
	};
};

export default useNewTransactionPage;
