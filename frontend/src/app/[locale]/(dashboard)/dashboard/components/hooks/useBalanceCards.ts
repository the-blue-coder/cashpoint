"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { OPERATOR_ORDER } from "@/constants/operators";
import { formatAmount } from "@/lib/utils";
import type { TOperator } from "@/types/operator";

const useBalanceCards = ({ cash, operatorEntities, operators }: TUseBalanceCardsProps) => {
	const t = useTranslations("dashboard.sections");

	const operatorsList = useMemo(() => {
		const operatorMap = new Map<string, TOperator>();

		operatorEntities.forEach((op) => {
			const iri = (op as any)["@id"] ?? op.id;
			operatorMap.set(iri, op);
			operatorMap.set(op.id, op);
		});

		return Object.entries(operators)
			.map(([operatorKey, balance]) => {
				const operator = operatorMap.get(operatorKey);
				return {
					balance: `${formatAmount(balance)} Ar`,
					id: operatorKey,
					name: operator?.name ?? operatorKey,
				};
			})
			.sort((a, b) => (OPERATOR_ORDER[a.name] ?? 99) - (OPERATOR_ORDER[b.name] ?? 99));
	}, [operatorEntities, operators]);

	const cashLabel = t("cashAvailable");
	const formattedCash = `${formatAmount(cash)} Ar`;
	const title = t("balances");

	return { cashLabel, formattedCash, operatorsList, title };
};

type TUseBalanceCardsProps = {
	cash: number;
	operatorEntities: TOperator[];
	operators: Record<string, number>;
};

export default useBalanceCards;
