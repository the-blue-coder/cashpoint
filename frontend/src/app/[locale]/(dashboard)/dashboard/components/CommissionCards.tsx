"use client";

import useCommissionCards from "./hooks/useCommissionCards";
import type { TDashboardStats } from "@/types/dashboard";

const CommissionCards: React.FC<TCommissionCardsProps> = ({ stats }) => {
	const { commissionsList, formattedTotal, totalLabel } = useCommissionCards({ stats });

	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{commissionsList.map(({ id, name, amount }) => (
				<div key={id} className="rounded-lg border bg-card p-5 space-y-1">
					<p className="text-sm text-muted-foreground">{name}</p>
					<p className="text-2xl font-bold">{amount}</p>
				</div>
			))}
			<div className="rounded-lg border bg-card p-5 space-y-1">
				<p className="text-sm text-muted-foreground">{totalLabel}</p>
				<p className="text-2xl font-bold">{formattedTotal}</p>
			</div>
		</div>
	);
};

type TCommissionCardsProps = {
	stats: TDashboardStats;
};

export default CommissionCards;
