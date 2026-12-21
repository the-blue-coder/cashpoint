"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@/lib/i18n";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import type { TOperator } from "@/types/operator";
import type { TTransaction } from "@/types/transaction";
import type { TTransactionFormData } from "@/schemas/transaction";

const useEditTransactionPage = ({ id }: TUseEditTransactionPageProps) => {
	const { getToken, isLoaded, isSignedIn } = useAuth();
	const router = useRouter();
	const t = useTranslations("transactions.edit");
	const queryClient = useQueryClient();

	const { data: transaction, isLoading: isLoadingTransaction } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["transactions", id],
		queryFn: async () => {
			const token = await getToken();
			return api.get<TTransaction>(`/api/transactions/${id}`, token ?? undefined);
		},
	});

	const { isLoading: isLoadingOperators } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const { mutateAsync } = useMutation({
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["transactions"] });
		},
		mutationFn: async (data: TTransactionFormData) => {
			const showOperator = data.type !== "PROVISIONING" && data.type !== "PERSONAL_WITHDRAWAL";
			const payload: Record<string, unknown> = {
				amount: data.amount,
				commission: data.commission ?? null,
				note: data.note || null,
				operator: null,
				type: data.type,
			};

			if (showOperator && data.operator) {
				payload.operator = `/api/operators/${data.operator}`;
			}

			const token = await getToken();
			return api.patch(`/api/transactions/${id}`, payload, token ?? undefined);
		},
	});

	const isLoading = !isLoaded || isLoadingTransaction || isLoadingOperators;

	const backToListLabel = t("backToList");
	const submitLabel = t("submit");
	const titleLabel = t("title");

	const handleBack = () => {
		router.push("/transactions");
	};

	return {
		backToListLabel,
		isLoading,
		submitLabel,
		titleLabel,
		transaction,
		handleBack,
		mutateAsync,
	};
};

type TUseEditTransactionPageProps = {
	id: string;
};

export default useEditTransactionPage;
