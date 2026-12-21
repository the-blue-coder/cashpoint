export type TDashboardStats = {
	DEPOSIT: { byOperator: Record<string, number>; total: number };
	PERSONAL_WITHDRAWAL: { total: number };
	PROVISIONING: { total: number };
	TRANSFER: { byOperator: Record<string, { commission: number; total: number }>; commission: number; total: number };
	WITHDRAWAL: { byOperator: Record<string, { commission: number; total: number }>; commission: number; total: number };
};
