"use client";

import { useTranslations } from "next-intl";
import { OPERATOR_ORDER } from "@/constants/operators";
import type { TOperator } from "@/types/operator";
import type { TTransaction, TTransactionType } from "@/types/transaction";

const useOperatorStats = ({ transactions }: TUseOperatorStatsProps) => {
	const t = useTranslations("transactions");

	const columns = {
		depot: t("types.deposit"),
		name: t("columns.operator"),
		retrait: t("types.withdrawal"),
		total: t("columns.amount"),
		transfert: t("types.transfer"),
	};

	const rows = buildRows(transactions);

	return { columns, rows };
};

const buildRows = (transactions: TTransaction[]): TOperatorRow[] => {
	const map = new Map<string, TOperatorRow>();

	transactions.forEach((tx) => {
		if (!tx.operator) {
			return;
		}

		const key = tx.operator.id;
		if (!map.has(key)) {
			map.set(key, {
				byType: { DEPOSIT: 0, PERSONAL_WITHDRAWAL: 0, PROVISIONING: 0, TRANSFER: 0, WITHDRAWAL: 0 },
				operator: tx.operator,
				total: 0,
			});
		}
		const row = map.get(key)!;
		row.byType[tx.type] += tx.amount;
		row.total += tx.amount;
	});

	return Array.from(map.values()).sort((a, b) => (OPERATOR_ORDER[a.operator.name] ?? 99) - (OPERATOR_ORDER[b.operator.name] ?? 99));
};

export type TOperatorRow = {
	byType: Record<TTransactionType, number>;
	operator: TOperator;
	total: number;
};

type TUseOperatorStatsProps = {
	transactions: TTransaction[];
};

export default useOperatorStats;
