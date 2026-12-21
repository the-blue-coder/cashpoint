"use client";

import useOperatorStats from "./hooks/useOperatorStats";
import type { TTransaction } from "@/types/transaction";

const OperatorStats: React.FC<TOperatorStatsProps> = ({ transactions }) => {
	const { columns, rows } = useOperatorStats({ transactions });

	return (
		<div className="rounded-lg border bg-card overflow-hidden">
			<table className="w-full text-sm">
				<thead>
					<tr className="border-b bg-muted/50">
						<th className="px-4 py-3 text-left font-medium text-muted-foreground">{columns.name}</th>
						<th className="px-4 py-3 text-right font-medium text-muted-foreground">{columns.retrait}</th>
						<th className="px-4 py-3 text-right font-medium text-muted-foreground">{columns.depot}</th>
						<th className="px-4 py-3 text-right font-medium text-muted-foreground">{columns.transfert}</th>
						<th className="px-4 py-3 text-right font-medium text-muted-foreground">{columns.total}</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => (
						<tr key={row.operator.id} className="border-b last:border-0">
							<td className="px-4 py-3 font-medium">{row.operator.name}</td>
							<td className="px-4 py-3 text-right text-muted-foreground">Ar {row.byType.WITHDRAWAL.toLocaleString()}</td>
							<td className="px-4 py-3 text-right text-muted-foreground">Ar {row.byType.DEPOSIT.toLocaleString()}</td>
							<td className="px-4 py-3 text-right text-muted-foreground">Ar {row.byType.TRANSFER.toLocaleString()}</td>
							<td className="px-4 py-3 text-right font-semibold">Ar {row.total.toLocaleString()}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

type TOperatorStatsProps = {
	transactions: TTransaction[];
};

export default OperatorStats;
