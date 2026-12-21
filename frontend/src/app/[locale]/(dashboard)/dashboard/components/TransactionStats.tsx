"use client";

import useTransactionStats from "./hooks/useTransactionStats";
import type { TDashboardStats } from "@/types/dashboard";

const TransactionStats: React.FC<TTransactionStatsProps> = ({ stats }) => {
	const { displayStats, labels, operatorMap, tableLabels } = useTransactionStats({ stats });

	return (
		<div className="space-y-4">
			{/* Withdrawal */}
			<div className="rounded-lg border bg-card p-6 space-y-3">
				<div>
					<h3 className="text-lg font-semibold">{labels.withdrawal}</h3>
					<p className="text-sm text-muted-foreground">
						{tableLabels.total}: <span className="font-semibold">{displayStats.withdrawal.total} Ar</span> • {tableLabels.commission}:
						<span className="font-semibold"> {displayStats.withdrawal.commission} Ar</span>
					</p>
				</div>
				{Object.keys(displayStats.withdrawal.byOperator).length > 0 && (
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="border-b">
									<th className="text-left py-2 px-3">{tableLabels.operator}</th>
									<th className="text-right py-2 px-3">{tableLabels.amount}</th>
									<th className="text-right py-2 px-3">{tableLabels.commission}</th>
								</tr>
							</thead>
							<tbody>
								{Object.entries(displayStats.withdrawal.byOperator).map(([key, data]) => (
									<tr key={key} className="border-b last:border-b-0">
										<td className="py-2 px-3">{operatorMap.get(key) || key}</td>
										<td className="text-right py-2 px-3">{data.total} Ar</td>
										<td className="text-right py-2 px-3">{data.commission} Ar</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>

			{/* Deposit */}
			<div className="rounded-lg border bg-card p-6 space-y-3">
				<div>
					<h3 className="text-lg font-semibold">{labels.deposit}</h3>
					<p className="text-sm text-muted-foreground">
						{tableLabels.total}: <span className="font-semibold">{displayStats.deposit.total} Ar</span>
					</p>
				</div>
				{Object.keys(displayStats.deposit.byOperator).length > 0 && (
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="border-b">
									<th className="text-left py-2 px-3">{tableLabels.operator}</th>
									<th className="text-right py-2 px-3">{tableLabels.amount}</th>
								</tr>
							</thead>
							<tbody>
								{Object.entries(displayStats.deposit.byOperator).map(([key, total]) => (
									<tr key={key} className="border-b last:border-b-0">
										<td className="py-2 px-3">{operatorMap.get(key) || key}</td>
										<td className="text-right py-2 px-3">{total} Ar</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>

			{/* Transfer */}
			<div className="rounded-lg border bg-card p-6 space-y-3">
				<div>
					<h3 className="text-lg font-semibold">{labels.transfer}</h3>
					<p className="text-sm text-muted-foreground">
						{tableLabels.total}: <span className="font-semibold">{displayStats.transfer.total} Ar</span> • {tableLabels.commission}:
						<span className="font-semibold"> {displayStats.transfer.commission} Ar</span>
					</p>
				</div>
				{Object.keys(displayStats.transfer.byOperator).length > 0 && (
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="border-b">
									<th className="text-left py-2 px-3">{tableLabels.operator}</th>
									<th className="text-right py-2 px-3">{tableLabels.amount}</th>
									<th className="text-right py-2 px-3">{tableLabels.commission}</th>
								</tr>
							</thead>
							<tbody>
								{Object.entries(displayStats.transfer.byOperator).map(([key, data]) => (
									<tr key={key} className="border-b last:border-b-0">
										<td className="py-2 px-3">{operatorMap.get(key) || key}</td>
										<td className="text-right py-2 px-3">{data.total} Ar</td>
										<td className="text-right py-2 px-3">{data.commission} Ar</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>

			{/* Provisioning */}
			<div className="rounded-lg border bg-card p-6 space-y-3">
				<h3 className="text-lg font-semibold">{labels.provisioning}</h3>
				<p className="text-sm text-muted-foreground">
					{tableLabels.total}: <span className="font-semibold">{displayStats.provisioning.total} Ar</span>
				</p>
			</div>

			{/* Personal Withdrawal */}
			<div className="rounded-lg border bg-card p-6 space-y-3">
				<h3 className="text-lg font-semibold">{labels.personalWithdrawal}</h3>
				<p className="text-sm text-muted-foreground">
					{tableLabels.total}: <span className="font-semibold">{displayStats.personalWithdrawal.total} Ar</span>
				</p>
			</div>
		</div>
	);
};

type TTransactionStatsProps = {
	stats: TDashboardStats;
};

export default TransactionStats;
