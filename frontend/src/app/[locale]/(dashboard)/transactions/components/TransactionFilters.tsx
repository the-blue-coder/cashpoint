"use client";

import useTransactionFilters from "./hooks/useTransactionFilters";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import type { TOperator } from "@/types/operator";
import type { TTransactionFilters } from "@/types/transaction";

const TransactionFilters: React.FC<TTransactionFiltersProps> = ({ filters, operators, onFilterChange }) => {
	const {
		dateFromLabel,
		dateToLabel,
		operatorOptions,
		operatorValue,
		typeOptions,
		typeValue,
		handleDateFromChange,
		handleDateToChange,
		handleOperatorChange,
		handleTypeChange,
	} = useTransactionFilters({ filters, operators, onFilterChange });

	return (
		<div className="flex flex-wrap gap-3">
			<Select value={typeValue} onValueChange={handleTypeChange}>
				<SelectTrigger className="w-44">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{typeOptions.map((opt) => (
						<SelectItem key={opt.value} value={opt.value}>
							{opt.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

			<Select value={operatorValue} onValueChange={handleOperatorChange}>
				<SelectTrigger className="w-48">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{operatorOptions.map((opt) => (
						<SelectItem key={opt.value} value={opt.value}>
							{opt.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

			<div className="flex items-center gap-2">
				<span className="text-sm text-muted-foreground">{dateFromLabel}</span>
				<Input type="date" className="w-40" value={filters.dateFrom ?? ""} onChange={handleDateFromChange} />
			</div>

			<div className="flex items-center gap-2">
				<span className="text-sm text-muted-foreground">{dateToLabel}</span>
				<Input type="date" className="w-40" value={filters.dateTo ?? ""} onChange={handleDateToChange} />
			</div>
		</div>
	);
};

type TTransactionFiltersProps = {
	filters: TTransactionFilters;
	operators: TOperator[];
	onFilterChange: (key: keyof TTransactionFilters, value: string | undefined) => void;
};

export default TransactionFilters;
