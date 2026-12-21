"use client";

import useTransactionsPage from "./hooks/useTransactionsPage";
import TransactionFilters from "./components/TransactionFilters";
import TransactionTable from "./components/TransactionTable";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";

const TransactionsPage: React.FC = () => {
	const { error, filters, isFetching, isLoading, newOperationLabel, operators, title, transactions, handleNewOperation, setFilter } =
		useTransactionsPage();

	const hasData = transactions.length > 0;

	if (isLoading || (isFetching && !hasData)) {
		return (
			<div className="flex items-center justify-center py-20">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	if (error) {
		return <div className="py-20 text-center text-sm text-destructive">{error}</div>;
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">{title}</h1>
				<Button className="cursor-pointer" onClick={handleNewOperation}>
					{newOperationLabel}
				</Button>
			</div>

			<TransactionFilters filters={filters} operators={operators} onFilterChange={setFilter} />

			<div className={isFetching ? "pointer-events-none opacity-40" : ""}>
				<TransactionTable transactions={transactions} />
			</div>
		</div>
	);
};

export default TransactionsPage;
