"use client";

import { Controller } from "react-hook-form";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import DeleteModal from "@/components/ui/DeleteModal";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import NumberInput from "@/components/ui/NumberInput";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TOperator } from "@/types/operator";
import type { TTransactionType } from "@/types/transaction";
import type { TTransactionFormData } from "@/schemas/transaction";

const TransactionForm: React.FC<TTransactionFormProps> = ({
	control,
	errors,
	isDisabled,
	isLoadingOperators,
	labels,
	operators,
	showCommission,
	showOperator,
	submitError,
	typeOptions,
	handleBack,
	onSubmit,
	register,
}) => {
	return (
		<div className="max-w-lg">
			<form onSubmit={onSubmit} className="space-y-4">
				<div className="space-y-1.5">
					<Label>{labels.type}</Label>
					<Controller
						control={control}
						name="type"
						render={({ field }) => (
							<Select value={field.value ?? ""} onValueChange={field.onChange} disabled={isDisabled}>
								<SelectTrigger className="w-full cursor-pointer">
									<SelectValue placeholder={labels.selectType} />
								</SelectTrigger>
								<SelectContent>
									{typeOptions.map((opt) => (
										<SelectItem key={opt.value} value={opt.value} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
											{opt.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						)}
					/>
					{errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
				</div>

				{showOperator && (
					<div className="space-y-1.5">
						<Label>{labels.operator}</Label>
						{isLoadingOperators ? (
							<div className="flex items-center py-2">
								<LoadingSpinner size="sm" />
							</div>
						) : (
							<Controller
								control={control}
								name="operator"
								render={({ field }) => (
									<Select value={field.value ?? ""} onValueChange={field.onChange} disabled={isDisabled}>
										<SelectTrigger className="w-full cursor-pointer">
											<SelectValue placeholder={labels.selectOperator} />
										</SelectTrigger>
										<SelectContent>
											{operators.map((op) => (
												<SelectItem key={op.id} value={op.id} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
													{op.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
						)}
						{errors.operator && <p className="text-sm text-destructive">{errors.operator.message}</p>}
					</div>
				)}

				<div className="space-y-1.5">
					<Label>{labels.amount}</Label>
					<Controller
						control={control}
						name="amount"
						render={({ field }) => (
							<NumberInput
								value={field.value}
								placeholder={labels.amountPlaceholder}
								disabled={isDisabled}
								onChange={field.onChange}
							/>
						)}
					/>
					{errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
				</div>

				{showCommission && (
					<div className="space-y-1.5">
						<Label>{labels.commission}</Label>
						<Controller
							control={control}
							name="commission"
							render={({ field }) => (
								<NumberInput
									value={field.value}
									placeholder={labels.commissionPlaceholder}
									disabled={isDisabled}
									onChange={field.onChange}
								/>
							)}
						/>
						{errors.commission && <p className="text-sm text-destructive">{errors.commission.message}</p>}
					</div>
				)}

				<div className="space-y-1.5">
					<Label>{labels.note}</Label>
					<textarea
						className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
						rows={3}
						placeholder={labels.notePlaceholder}
						disabled={isDisabled}
						{...register("note")}
					/>
					{errors.note && <p className="text-sm text-destructive">{errors.note.message}</p>}
				</div>

				{submitError && <p className="text-sm text-destructive">{submitError}</p>}

				<div className="flex items-center gap-3">
					<Button type="submit" disabled={isDisabled} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
						{labels.submit}
					</Button>
					<Button type="button" variant="outline" onClick={handleBack} disabled={isDisabled} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
						{labels.backToList}
					</Button>
				</div>
			</form>
		</div>
	);
};

type TTypeOption = {
	label: string;
	value: TTransactionType;
};

type TFormLabels = {
	amount: string;
	amountPlaceholder: string;
	backToList: string;
	commission: string;
	commissionPlaceholder: string;
	note: string;
	notePlaceholder: string;
	operator: string;
	selectOperator: string;
	selectType: string;
	submit: string;
	type: string;
};

type TTransactionFormProps = {
	control: Control<TTransactionFormData>;
	errors: FieldErrors<TTransactionFormData>;
	isDisabled: boolean;
	isLoadingOperators: boolean;
	labels: TFormLabels;
	operators: TOperator[];
	showCommission: boolean;
	showOperator: boolean;
	submitError: string | null;
	typeOptions: TTypeOption[];
	handleBack: () => void;
	onSubmit: React.FormEventHandler<HTMLFormElement>;
	register: UseFormRegister<TTransactionFormData>;
};

export default TransactionForm;
