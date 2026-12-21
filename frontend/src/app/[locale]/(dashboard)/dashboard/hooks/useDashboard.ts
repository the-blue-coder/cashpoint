"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import moment from "moment";
import api from "@/lib/api";
import { useBalances } from "@/app/[locale]/(dashboard)/dashboard/hooks/useBalances";
import useMercure from "@/hooks/useMercure";
import type { TDashboardStats } from "@/types/dashboard";
import type { TTransaction } from "@/types/transaction";

const useDashboard = () => {
	const { getToken, isLoaded, isSignedIn } = useAuth();
	const t = useTranslations("dashboard");
	const queryClient = useQueryClient();

	const [commissionsDateRange, setCommissionsDateRange] = useState({
		from: moment().startOf("month").toDate(),
		to: moment().toDate(),
	});

	const [transactionsDateRange, setTransactionsDateRange] = useState({
		from: moment().startOf("month").toDate(),
		to: moment().toDate(),
	});

	const handleMercureUpdate = useCallback(() => {
		queryClient.invalidateQueries({ queryKey: ["dashboard-commissions"] });
		queryClient.invalidateQueries({ queryKey: ["dashboard-transactions"] });
		queryClient.invalidateQueries({ queryKey: ["transactions"] });
		queryClient.invalidateQueries({ queryKey: ["initialBalances"] });
	}, [queryClient]);

	useMercure("/dashboard", handleMercureUpdate);

	const commissionsFrom = moment(commissionsDateRange.from).startOf("day").format("YYYY-MM-DDTHH:mm:ss");
	const commissionsTo = moment(commissionsDateRange.to).endOf("day").format("YYYY-MM-DDTHH:mm:ss");

	const transactionsFrom = moment(transactionsDateRange.from).startOf("day").format("YYYY-MM-DDTHH:mm:ss");
	const transactionsTo = moment(transactionsDateRange.to).endOf("day").format("YYYY-MM-DDTHH:mm:ss");

	const { data: commissionsData, isLoading: isLoadingCommissions } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["dashboard-commissions", commissionsFrom, commissionsTo],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TTransaction[] }>(
				`/api/transactions?createdAt[after]=${commissionsFrom}&createdAt[before]=${commissionsTo}&pagination=false`,
				token ?? undefined
			);
		},
	});

	const { data: transactionsData, isLoading: isLoadingTransactions } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["dashboard-transactions", transactionsFrom, transactionsTo],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TTransaction[] }>(
				`/api/transactions?createdAt[after]=${transactionsFrom}&createdAt[before]=${transactionsTo}&pagination=false`,
				token ?? undefined
			);
		},
	});

	const { cash, isLoading: isLoadingBalances, operatorEntities, operators } = useBalances();

	const commissionsStats = computeStats(commissionsData?.member ?? []);
	const transactionsStats = computeStats(transactionsData?.member ?? []);

	const title = t("title");
	const commissionsTitle = t("sections.commissions");
	const transactionsTitle = t("sections.transactions");
	const balances = { cash, operatorEntities, operators };

	return {
		balances,
		commissionsDateRange,
		commissionsStats,
		commissionsTitle,
		error: null,
		isLoading: !isLoaded || isLoadingBalances || isLoadingCommissions || isLoadingTransactions,
		title,
		transactionsDateRange,
		transactionsStats,
		transactionsTitle,
		setCommissionsDateRange,
		setTransactionsDateRange,
	};
};

const computeStats = (transactions: TTransaction[]): TDashboardStats => {
	const stats: TDashboardStats = {
		DEPOSIT: { byOperator: {}, total: 0 },
		PERSONAL_WITHDRAWAL: { total: 0 },
		PROVISIONING: { total: 0 },
		TRANSFER: { byOperator: {}, commission: 0, total: 0 },
		WITHDRAWAL: { byOperator: {}, commission: 0, total: 0 },
	};

	transactions.forEach((tx) => {
		const operatorKey = tx.operator?.id ?? null;

		switch (tx.type) {
			case "PROVISIONING":
				stats.PROVISIONING.total += tx.amount;
				break;

			case "DEPOSIT":
				stats.DEPOSIT.total += tx.amount;
				if (operatorKey) {
					if (!stats.DEPOSIT.byOperator[operatorKey]) {
						stats.DEPOSIT.byOperator[operatorKey] = 0;
					}
					stats.DEPOSIT.byOperator[operatorKey] += tx.amount;
				}
				break;

			case "WITHDRAWAL":
				stats.WITHDRAWAL.total += tx.amount;
				stats.WITHDRAWAL.commission += tx.commission ?? 0;
				if (operatorKey) {
					if (!stats.WITHDRAWAL.byOperator[operatorKey]) {
						stats.WITHDRAWAL.byOperator[operatorKey] = { commission: 0, total: 0 };
					}
					stats.WITHDRAWAL.byOperator[operatorKey].total += tx.amount;
					stats.WITHDRAWAL.byOperator[operatorKey].commission += tx.commission ?? 0;
				}
				break;

			case "PERSONAL_WITHDRAWAL":
				stats.PERSONAL_WITHDRAWAL.total += tx.amount;
				break;

			case "TRANSFER":
				stats.TRANSFER.total += tx.amount;
				stats.TRANSFER.commission += tx.commission ?? 0;
				if (operatorKey) {
					if (!stats.TRANSFER.byOperator[operatorKey]) {
						stats.TRANSFER.byOperator[operatorKey] = { commission: 0, total: 0 };
					}
					stats.TRANSFER.byOperator[operatorKey].total += tx.amount;
					stats.TRANSFER.byOperator[operatorKey].commission += tx.commission ?? 0;
				}
				break;
		}
	});

	return stats;
};

export default useDashboard;
