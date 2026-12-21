export type TOperator = {
	id: string;
	code: string;
	name: string;
};

export type TInitialBalance = {
	operator?: string | null;
	amount: number;
};
