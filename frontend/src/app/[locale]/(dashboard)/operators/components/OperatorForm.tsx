"use client";

import { useEffect } from "react";
import useOperatorForm from "./hooks/useOperatorForm";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";

const OperatorForm: React.FC<TOperatorFormProps> = ({ operatorId }) => {
	const {
		backToListLabel,
		codeLabel,
		codePlaceholder,
		errors,
		isDisabled,
		isLoading,
		nameLabel,
		namePlaceholder,
		operator,
		submitError,
		submitLabel,
		titleLabel,
		handleBack,
		onSubmit,
		populateForm,
		register,
	} = useOperatorForm({ operatorId });

	// Populate form fields when operator data arrives in edit mode
	useEffect(() => {
		if (operator) {
			populateForm(operator);
		}
	}, [operator, populateForm]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-20">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-4">
				<button type="button" onClick={handleBack} className="cursor-pointer text-muted-foreground hover:text-foreground">
					<ArrowLeft size={20} />
				</button>
				<h1 className="text-2xl font-semibold">{titleLabel}</h1>
			</div>

			<div className="max-w-lg">
				<form onSubmit={onSubmit} className="space-y-4">
					<div className="space-y-1.5">
						<Label htmlFor="name">{nameLabel}</Label>
						<Input id="name" type="text" placeholder={namePlaceholder} disabled={isDisabled} {...register("name")} />
						{errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
					</div>

					<div className="space-y-1.5">
						<Label htmlFor="code">{codeLabel}</Label>
						<Input id="code" type="text" placeholder={codePlaceholder} disabled={isDisabled} className="uppercase" {...register("code")} />
						{errors.code && <p className="text-sm text-destructive">{errors.code.message}</p>}
					</div>

					{submitError && <p className="text-sm text-destructive">{submitError}</p>}

					<div className="flex items-center gap-3">
						<Button type="submit" disabled={isDisabled} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
							{submitLabel}
						</Button>
						<Button type="button" variant="outline" onClick={handleBack} disabled={isDisabled} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
							{backToListLabel}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
};

type TOperatorFormProps = {
	operatorId?: string;
};

export default OperatorForm;
