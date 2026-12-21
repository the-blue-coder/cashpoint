"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/api";
import type { TInitialBalance, TOperator } from "@/types/operator";
import type { TTransaction } from "@/types/transaction";

export const useBalances = () => {
	const { getToken, isLoaded, isSignedIn } = useAuth();

	const { data: initialBalancesData = { member: [] }, isLoading: isLoadingInitialBalances } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["initialBalances"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TInitialBalance[] }>("/api/initial-balances?pagination=false", token ?? undefined);
		},
	});

	const { data: transactionsData = { member: [] }, isLoading: isLoadingTransactions } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["transactions"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TTransaction[] }>("/api/transactions?pagination=false", token ?? undefined);
		},
	});

	const { data: operatorsData = { member: [] }, isLoading: isLoadingOperators } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const initialBalances = initialBalancesData.member ?? [];
	const transactions = transactionsData.member ?? [];
	const operatorEntities = operatorsData.member ?? [];

	const cash = computeCash(initialBalances, transactions);
	const operators = computeOperatorBalances(initialBalances, transactions);

	return {
		cash,
		isLoading: !isLoaded || isLoadingInitialBalances || isLoadingOperators || isLoadingTransactions,
		operatorEntities,
		operators,
	};
};

const computeCash = (initialBalances: TInitialBalance[], transactions: TTransaction[]): number => {
	const initialCash = initialBalances.find((b) => b.operator == null)?.amount ?? 0;

	let sum = initialCash;

	for (const tx of transactions) {
		const amount = tx.amount ?? 0;

		if (tx.type === "DEPOSIT" || tx.type === "TRANSFER" || tx.type === "PROVISIONING") {
			sum += amount;
		} else if (tx.type === "WITHDRAWAL" || tx.type === "PERSONAL_WITHDRAWAL") {
			sum -= amount;
		}
	}

	return sum;
};

const computeOperatorBalances = (
	initialBalances: TInitialBalance[],
	transactions: TTransaction[]
): Record<string, number> => {
	const balances: Record<string, number> = {};

	for (const ib of initialBalances) {
		if (ib.operator) {
			balances[ib.operator] = ib.amount;
		}
	}

	for (const tx of transactions) {
		const operatorKey = getOperatorKey(tx.operator);
		if (!operatorKey) continue;

		if (!balances[operatorKey]) {
			balances[operatorKey] = 0;
		}

		const amount = tx.amount ?? 0;
		const commission = tx.commission ?? 0;

		if (tx.type === "WITHDRAWAL") {
			balances[operatorKey] += amount + commission;
		} else if (tx.type === "DEPOSIT") {
			balances[operatorKey] -= amount;
		} else if (tx.type === "TRANSFER") {
			balances[operatorKey] -= amount - commission;
		}
	}

	return balances;
};

const getOperatorKey = (operator: any): string => {
	if (typeof operator === "string") {
		return operator;
	}
	if (operator && typeof operator === "object") {
		if (operator["@id"]) {
			return operator["@id"];
		}
		if (operator.id) {
			return operator.id;
		}
	}
	return "";
};
