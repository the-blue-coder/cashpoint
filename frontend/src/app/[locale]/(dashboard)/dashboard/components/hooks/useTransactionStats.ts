"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import api from "@/lib/api";
import { formatAmount } from "@/lib/utils";
import type { TDashboardStats } from "@/types/dashboard";
import type { TOperator } from "@/types/operator";

const useTransactionStats = ({ stats }: TUseTransactionStatsProps) => {
	const t = useTranslations("transactions.types");
	const tStats = useTranslations("dashboard.transactionStats");
	const { getToken, isSignedIn } = useAuth();

	const labels = {
		deposit: t("deposit"),
		personalWithdrawal: t("personalWithdrawal"),
		provisioning: t("provisioning"),
		transfer: t("transfer"),
		withdrawal: t("withdrawal"),
	};

	const tableLabels = {
		amount: tStats("amount"),
		commission: tStats("commission"),
		operator: tStats("operator"),
		total: tStats("total"),
	};

	const { data } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const operators = data?.member ?? [];

	const { displayStats, operatorMap } = useMemo(() => {
		const map = new Map<string, string>();

		// Build map of operator IRI/ID to operator name
		operators.forEach((op) => {
			const iri = (op as any)["@id"] ?? op.id;
			map.set(iri, op.name);
			map.set(op.id, op.name);
		});

		const display = {
			provisioning: {
				total: formatAmount(stats.PROVISIONING.total),
			},
			deposit: {
				byOperator: {} as Record<string, string>,
				total: formatAmount(stats.DEPOSIT.total),
			},
			withdrawal: {
				byOperator: {} as Record<string, { commission: string; total: string }>,
				commission: formatAmount(stats.WITHDRAWAL.commission),
				total: formatAmount(stats.WITHDRAWAL.total),
			},
			personalWithdrawal: {
				total: formatAmount(stats.PERSONAL_WITHDRAWAL.total),
			},
			transfer: {
				byOperator: {} as Record<string, { commission: string; total: string }>,
				commission: formatAmount(stats.TRANSFER.commission),
				total: formatAmount(stats.TRANSFER.total),
			},
		};

		// Format deposit byOperator
		Object.entries(stats.DEPOSIT.byOperator).forEach(([key, total]) => {
			display.deposit.byOperator[key] = formatAmount(total);
		});

		// Format withdrawal byOperator
		Object.entries(stats.WITHDRAWAL.byOperator).forEach(([key, data]) => {
			display.withdrawal.byOperator[key] = {
				commission: formatAmount(data.commission),
				total: formatAmount(data.total),
			};
		});

		// Format transfer byOperator
		Object.entries(stats.TRANSFER.byOperator).forEach(([key, data]) => {
			display.transfer.byOperator[key] = {
				commission: formatAmount(data.commission),
				total: formatAmount(data.total),
			};
		});

		return { displayStats: display, operatorMap: map };
	}, [operators, stats]);

	return { displayStats, labels, operatorMap, tableLabels };
};

type TUseTransactionStatsProps = {
	stats: TDashboardStats;
};

export default useTransactionStats;
