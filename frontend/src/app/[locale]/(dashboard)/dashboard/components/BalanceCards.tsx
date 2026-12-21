"use client";

import useBalanceCards from "./hooks/useBalanceCards";
import type { TOperator } from "@/types/operator";

const BalanceCards: React.FC<TBalanceCardsProps> = ({ cash, operatorEntities, operators }) => {
	const { cashLabel, formattedCash, operatorsList, title } = useBalanceCards({ cash, operatorEntities, operators });

	return (
		<div className="space-y-3">
			<h2 className="text-lg font-semibold">{title}</h2>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{operatorsList.map(({ id, name, balance }) => (
					<div key={id} className="rounded-lg border bg-card p-5 space-y-1">
						<p className="text-sm text-muted-foreground">{name}</p>
						<p className="text-2xl font-bold">{balance}</p>
					</div>
				))}
				<div className="rounded-lg border bg-card p-5 space-y-1">
					<p className="text-sm text-muted-foreground">{cashLabel}</p>
					<p className="text-2xl font-bold">{formattedCash}</p>
				</div>
			</div>
		</div>
	);
};

type TBalanceCardsProps = {
	cash: number;
	operatorEntities: TOperator[];
	operators: Record<string, number>;
};

export default BalanceCards;
