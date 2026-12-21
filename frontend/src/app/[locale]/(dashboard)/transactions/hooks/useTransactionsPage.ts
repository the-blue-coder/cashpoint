"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@/lib/i18n";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import type { TOperator } from "@/types/operator";
import type { TTransaction, TTransactionFilters } from "@/types/transaction";

const useTransactionsPage = () => {
	const { getToken, isLoaded, isSignedIn } = useAuth();
	const router = useRouter();
	const t = useTranslations("transactions");

	const [filters, setFilters] = useState<TTransactionFilters>({});

	const { data: transactionsData, error, isFetching, isLoading } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["transactions", filters],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TTransaction[] }>(buildUrl(filters), token ?? undefined);
		},
	});

	const { data: operatorsData } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const transactions = transactionsData?.member ?? [];
	const operators = operatorsData?.member ?? [];
	const title = t("title");
	const newOperationLabel = t("newOperation");

	const setFilter = (key: keyof TTransactionFilters, value: string | undefined) => {
		setFilters((prev) => ({ ...prev, [key]: value }));
	};

	const handleNewOperation = () => {
		router.push("/transactions/new");
	};

	return {
		error: error?.message ?? null,
		filters,
		isFetching,
		isLoading: !isLoaded || isLoading,
		newOperationLabel,
		operators,
		title,
		transactions,
		handleNewOperation,
		setFilter,
	};
};

const buildUrl = (filters: TTransactionFilters): string => {
	const params = new URLSearchParams();
	params.append("order[createdAt]", "desc");

	if (filters.type) {
		params.append("type", filters.type);
	}

	if (filters.operator) {
		params.append("operator", filters.operator);
	}

	if (filters.dateFrom) {
		params.append("createdAt[after]", filters.dateFrom);
	}

	if (filters.dateTo) {
		params.append("createdAt[before]", filters.dateTo);
	}

	return `/api/transactions?${params.toString()}`;
};

export default useTransactionsPage;
