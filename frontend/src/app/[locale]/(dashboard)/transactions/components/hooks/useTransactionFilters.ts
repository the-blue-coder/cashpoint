"use client";

import { useTranslations } from "next-intl";
import type { TOperator } from "@/types/operator";
import type { TTransactionFilters } from "@/types/transaction";

const useTransactionFilters = ({ filters, operators, onFilterChange }: TUseTransactionFiltersProps) => {
	const t = useTranslations("transactions");

	const typeOptions = [
		{ label: t("filters.allTypes"), value: "all" },
		{ label: t("types.withdrawal"), value: "WITHDRAWAL" },
		{ label: t("types.deposit"), value: "DEPOSIT" },
		{ label: t("types.transfer"), value: "TRANSFER" },
	];

	const operatorOptions = [
		{ label: t("filters.allOperators"), value: "all" },
		...operators.map((op) => ({ label: op.name, value: `/api/operators/${op.id}` })),
	];

	const typeValue = filters.type ?? "all";
	const operatorValue = filters.operator ?? "all";

	const handleTypeChange = (value: string) => {
		onFilterChange("type", value === "all" ? undefined : value);
	};

	const handleOperatorChange = (value: string) => {
		onFilterChange("operator", value === "all" ? undefined : value);
	};

	const handleDateFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		onFilterChange("dateFrom", e.target.value || undefined);
	};

	const handleDateToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		onFilterChange("dateTo", e.target.value || undefined);
	};

	const dateFromLabel = t("filters.dateFrom");
	const dateToLabel = t("filters.dateTo");

	return {
		dateFromLabel,
		dateToLabel,
		filters,
		operatorOptions,
		operatorValue,
		typeOptions,
		typeValue,
		handleDateFromChange,
		handleDateToChange,
		handleOperatorChange,
		handleTypeChange,
	};
};

type TUseTransactionFiltersProps = {
	filters: TTransactionFilters;
	operators: TOperator[];
	onFilterChange: (key: keyof TTransactionFilters, value: string | undefined) => void;
};

export default useTransactionFilters;
