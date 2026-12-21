"use client";

import useDashboard from "./hooks/useDashboard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import BalanceCards from "./components/BalanceCards";
import CommissionCards from "./components/CommissionCards";
import DashboardDateRangePicker from "./components/DashboardDateRangePicker";
import TransactionStats from "./components/TransactionStats";

const DashboardPage: React.FC = () => {
	const {
		balances,
		commissionsDateRange,
		commissionsStats,
		commissionsTitle,
		error,
		isLoading,
		title,
		transactionsDateRange,
		transactionsStats,
		transactionsTitle,
		setCommissionsDateRange,
		setTransactionsDateRange,
	} = useDashboard();

	if (isLoading) {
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
		<>
			<h1 className="text-2xl font-semibold">{title}</h1>

			<div className="mt-4">
				<BalanceCards cash={balances.cash} operatorEntities={balances.operatorEntities} operators={balances.operators} />
			</div>

			<div className="mt-6 space-y-3">
				<div className="flex items-center gap-3">
					<h2 className="text-lg font-semibold">{commissionsTitle}</h2>
					<DashboardDateRangePicker value={commissionsDateRange} onChange={setCommissionsDateRange} />
				</div>
				<CommissionCards stats={commissionsStats} />
			</div>

			<div className="mt-6 space-y-3">
				<div className="flex items-center gap-3">
					<h2 className="text-lg font-semibold">{transactionsTitle}</h2>
					<DashboardDateRangePicker value={transactionsDateRange} onChange={setTransactionsDateRange} />
				</div>
				<TransactionStats stats={transactionsStats} />
			</div>
		</>
	);
};

export default DashboardPage;
