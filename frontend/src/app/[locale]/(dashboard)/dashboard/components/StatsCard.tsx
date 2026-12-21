"use client";

import useStatsCard from "./hooks/useStatsCard";
import type { TTransactionType } from "@/types/transaction";

const StatsCard: React.FC<TStatsCardProps> = ({ total, type }) => {
	const { formattedAmount, label } = useStatsCard({ total, type });

	return (
		<div className="rounded-lg border bg-card p-5 space-y-1">
			<p className="text-sm text-muted-foreground">{label}</p>
			<p className="text-2xl font-bold">{formattedAmount}</p>
		</div>
	);
};

type TStatsCardProps = {
	total: number;
	type: TTransactionType;
};

export default StatsCard;
