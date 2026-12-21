"use client";

import useOperatorsPage from "@/app/[locale]/(dashboard)/operators/hooks/useOperatorsPage";
import OperatorTable from "@/app/[locale]/(dashboard)/operators/components/OperatorTable";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";

const OperatorsPage: React.FC = () => {
	const { error, isFetching, isLoading, newOperatorLabel, operators, title, handleNewOperator } = useOperatorsPage();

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
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">{title}</h1>
				<Button className="cursor-pointer" onClick={handleNewOperator}>
					{newOperatorLabel}
				</Button>
			</div>

			<OperatorTable isFetching={isFetching} operators={operators} />
		</div>
	);
};

export default OperatorsPage;
