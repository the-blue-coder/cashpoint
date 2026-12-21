"use client";

import { Controller } from "react-hook-form";
import useInitialBalancePage from "@/app/[locale]/(dashboard)/settings/initial-balance/hooks/useInitialBalancePage";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import NumberInput from "@/components/ui/NumberInput";
import { Button } from "@/components/ui/button";
import { Edit2 } from "lucide-react";

const InitialBalancePage: React.FC = () => {
	const {
		cancelLabel,
		cashLabel,
		control,
		error,
		errors,
		formattedCashAmount,
		hasBalances,
		isEditMode,
		isLoading,
		isSubmitting,
		modifyLabel,
		operatorRows,
		operators,
		submitLabel,
		title,
		handleCancel,
		handleModify,
		handleSubmit,
	} = useInitialBalancePage();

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
				{hasBalances && !isEditMode && (
					<Button onClick={handleModify} className="cursor-pointer">
						<Edit2 size={16} className="mr-2" />
						{modifyLabel}
					</Button>
				)}
			</div>

			{!hasBalances || isEditMode ? (
				<form onSubmit={handleSubmit} className="space-y-4 max-w-md">
					<div className="space-y-2">
						<label htmlFor="cash" className="block text-sm font-medium">
							{cashLabel}
						</label>
						<Controller
							control={control}
							name="__cash__"
							render={({ field }) => <NumberInput value={field.value} disabled={isSubmitting} onChange={field.onChange} />}
						/>
						{errors.__cash__ && <p className="text-xs text-destructive">{errors.__cash__.message}</p>}
					</div>

					{operators.map((operator) => (
						<div key={operator.id} className="space-y-2">
							<label htmlFor={operator.id} className="block text-sm font-medium">
								{operator.name}
							</label>
							<Controller
								control={control}
								name={operator.id}
								render={({ field }) => <NumberInput value={field.value} disabled={isSubmitting} onChange={field.onChange} />}
							/>
							{errors[operator.id] && <p className="text-xs text-destructive">{errors[operator.id]?.message}</p>}
						</div>
					))}

					{/* Form actions */}
					<div className="flex gap-2">
						<Button type="submit" disabled={isSubmitting} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
							{submitLabel}
						</Button>
						{hasBalances && (
							<Button
								type="button"
								variant="outline"
								onClick={handleCancel}
								disabled={isSubmitting}
								className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto"
							>
								{cancelLabel}
							</Button>
						)}
					</div>
				</form>
			) : (
				/* Read-only display */
				<div className="space-y-3 max-w-md">
					{/* Cash display */}
					<div className="rounded-lg border border-border bg-muted/30 p-4">
						<p className="text-sm text-muted-foreground">{cashLabel}</p>
						<p className="text-lg font-semibold">{formattedCashAmount}</p>
					</div>

					{operatorRows.map((row) => (
						<div key={row.id} className="rounded-lg border border-border bg-muted/30 p-4">
							<p className="text-sm text-muted-foreground">{row.name}</p>
							<p className="text-lg font-semibold">{row.formattedAmount}</p>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default InitialBalancePage;
