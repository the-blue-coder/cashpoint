"use client";

import { useTranslations } from "next-intl";
import { formatAmount } from "@/lib/utils";
import type { TTransactionType } from "@/types/transaction";

const useStatsCard = ({ total, type }: TUseStatsCardProps) => {
	const t = useTranslations("transactions.types");

	const label = t(typeKeyMap[type]);
	const formattedAmount = `${formatAmount(total)} Ar`;

	return { formattedAmount, label };
};

const typeKeyMap: Record<TTransactionType, "deposit" | "personalWithdrawal" | "provisioning" | "transfer" | "withdrawal"> = {
	DEPOSIT: "deposit",
	PERSONAL_WITHDRAWAL: "personalWithdrawal",
	PROVISIONING: "provisioning",
	TRANSFER: "transfer",
	WITHDRAWAL: "withdrawal",
};

type TUseStatsCardProps = {
	total: number;
	type: TTransactionType;
};

export default useStatsCard;
