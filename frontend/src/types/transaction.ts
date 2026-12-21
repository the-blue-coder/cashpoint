import type { TOperator } from "@/types/operator";

export type TTransactionType = "DEPOSIT" | "PERSONAL_WITHDRAWAL" | "PROVISIONING" | "TRANSFER" | "WITHDRAWAL";

export type TTransaction = {
	id: string;
	amount: number;
	commission?: number | null;
	createdAt: string;
	note: string | null;
	operator: TOperator | null;
	type: TTransactionType;
};

export type TTransactionFilters = {
	dateFrom?: string;
	dateTo?: string;
	operator?: string;
	type?: TTransactionType;
};
