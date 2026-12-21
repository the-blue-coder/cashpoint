"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import { OPERATOR_ORDER } from "@/constants/operators";
import { formatAmount } from "@/lib/utils";
import type { TDashboardStats } from "@/types/dashboard";
import type { TOperator } from "@/types/operator";

const useCommissionCards = ({ stats }: TUseCommissionCardsProps) => {
	const { getToken, isSignedIn } = useAuth();
	const t = useTranslations("dashboard.sections");

	const { data } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const operators = data?.member ?? [];

	const { commissionsList, formattedTotal } = useMemo(() => {
		const map = new Map<string, string>();

		operators.forEach((op) => {
			const iri = (op as any)["@id"] ?? op.id;
			map.set(iri, op.name);
			map.set(op.id, op.name);
		});

		const totals: Record<string, number> = {};

		Object.entries(stats.WITHDRAWAL.byOperator).forEach(([key, data]) => {
			if (!totals[key]) {
				totals[key] = 0;
			}
			totals[key] += data.commission;
		});

		Object.entries(stats.TRANSFER.byOperator).forEach(([key, data]) => {
			if (!totals[key]) {
				totals[key] = 0;
			}
			totals[key] += data.commission;
		});

		operators.forEach((op) => {
			const iri = (op as any)["@id"] ?? op.id;
			if (!(iri in totals) && !(op.id in totals)) {
				totals[iri] = 0;
			}
		});

		const list = Object.entries(totals)
			.map(([operatorKey, amount]) => ({
				amount: `${formatAmount(amount)} Ar`,
				id: operatorKey,
				name: map.get(operatorKey) ?? operatorKey,
			}))
			.sort((a, b) => (OPERATOR_ORDER[a.name] ?? 99) - (OPERATOR_ORDER[b.name] ?? 99));

		const total = stats.WITHDRAWAL.commission + stats.TRANSFER.commission;

		return { commissionsList: list, formattedTotal: `${formatAmount(total)} Ar` };
	}, [operators, stats]);

	const totalLabel = t("commissionsTotal");

	return { commissionsList, formattedTotal, totalLabel };
};

type TUseCommissionCardsProps = {
	stats: TDashboardStats;
};

export default useCommissionCards;
