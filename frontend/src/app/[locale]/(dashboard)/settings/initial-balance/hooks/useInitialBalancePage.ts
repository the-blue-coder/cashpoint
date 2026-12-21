"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "@/lib/api";
import { initialBalanceSchema, type TInitialBalanceFormData } from "@/schemas/initialBalance";
import { formatAmount } from "@/lib/utils";
import type { TOperator } from "@/types/operator";

const useInitialBalancePage = () => {
	const { getToken, isLoaded, isSignedIn } = useAuth();
	const queryClient = useQueryClient();
	const t = useTranslations("initialBalance");

	const [isEditMode, setIsEditMode] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const hasHydratedRef = useRef(false);

	const {
		data: balancesData,
		error: balancesError,
		isLoading: balancesLoading,
	} = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["initial-balances"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<TApiResponse>("/api/initial-balances?pagination=false", token ?? undefined);
		},
	});

	const {
		data: operatorsData,
		error: operatorsError,
		isLoading: operatorsLoading,
	} = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const balances = balancesData?.member ?? [];
	const operators = operatorsData?.member ?? [];
	const isLoading = !isLoaded || balancesLoading || operatorsLoading || !balancesData || !operatorsData;
	const error = balancesError?.message || operatorsError?.message || null;

	const getInitialFormValues = useCallback((): TInitialBalanceFormData => {
		const values: TInitialBalanceFormData = {};

		const cashBalance = balances.find((b) => extractOperatorId(b.operator) === null);
		values.__cash__ = cashBalance?.amount ?? 0;

		operators.forEach((op) => {
			const balance = balances.find((b) => extractOperatorId(b.operator) === op.id);
			values[op.id] = balance?.amount ?? 0;
		});

		return values;
	}, [balances, operators]);

	const form = useForm<TInitialBalanceFormData>({
		resolver: zodResolver(initialBalanceSchema),
		defaultValues: getInitialFormValues(),
	});

	const updateFormValues = useCallback(() => {
		form.reset(getInitialFormValues());
	}, [form, getInitialFormValues]);

	// Sync form values once both queries have resolved (one-shot - never overwrite user edits)
	useEffect(() => {
		if (!isLoading && !hasHydratedRef.current) {
			hasHydratedRef.current = true;
			updateFormValues();
		}
	}, [isLoading, updateFormValues]);

	const { mutateAsync: createBalance, isPending: isCreating } = useMutation({
		mutationFn: async (data: { operator: string | null; amount: number }) => {
			const payload = {
				operator: data.operator ? `/api/operators/${data.operator}` : null,
				amount: data.amount,
			};
			const token = await getToken();
			return api.post("/api/initial-balances", payload, token ?? undefined);
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["initial-balances"] }),
	});

	const { mutateAsync: patchBalance, isPending: isPatching } = useMutation({
		mutationFn: async (data: { id: string; operator: string | null; amount: number }) => {
			const token = await getToken();
			return api.patch(`/api/initial-balances/${data.id}`, { amount: data.amount }, token ?? undefined);
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["initial-balances"] }),
	});

	const isSubmitting = isCreating || isPatching || isSaving;

	const handleSubmit = form.handleSubmit(async (data: TInitialBalanceFormData) => {
		const operations: Array<{ operator: string | null; amount: number; id?: string }> = [];

		const cashAmount = data.__cash__ ?? 0;
		const existingCash = balances.find((b) => extractOperatorId(b.operator) === null);
		if (existingCash) {
			operations.push({ id: existingCash.id, operator: null, amount: cashAmount });
		} else {
			operations.push({ operator: null, amount: cashAmount });
		}

		operators.forEach((op) => {
			const amount = data[op.id] ?? 0;
			const existing = balances.find((b) => extractOperatorId(b.operator) === op.id);
			if (existing) {
				operations.push({ id: existing.id, operator: op.id, amount });
			} else {
				operations.push({ operator: op.id, amount });
			}
		});

		setIsSaving(true);
		try {
			const promises = operations.map((op) => {
				if (op.id) {
					return patchBalance(op as { id: string; operator: string | null; amount: number });
				} else {
					return createBalance({ operator: op.operator, amount: op.amount });
				}
			});
			await Promise.all(promises);
			setIsEditMode(false);
		} finally {
			setIsSaving(false);
		}
	});

	const handleModify = () => {
		setIsEditMode(true);
		updateFormValues();
	};

	const handleCancel = () => {
		setIsEditMode(false);
		updateFormValues();
	};

	const hasBalances = balances.length > 0;
	const cashRawAmount = balances.find((b) => extractOperatorId(b.operator) === null)?.amount ?? 0;
	const formattedCashAmount = `${formatAmount(cashRawAmount)} Ar`;
	const operatorRows = operators.map((op) => {
		const amount = balances.find((b) => extractOperatorId(b.operator) === op.id)?.amount ?? 0;
		return {
			id: op.id,
			name: op.name,
			formattedAmount: `${formatAmount(amount)} Ar`,
		};
	});

	const cancelLabel = t("cancel");
	const cashLabel = t("cashLabel");
	const modifyLabel = t("modify");
	const submitLabel = t("submit");
	const title = t("title");

	return {
		cancelLabel,
		cashLabel,
		control: form.control,
		error,
		errors: form.formState.errors,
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
	};
};

const extractOperatorId = (operator: string | null): string | null => {
	if (!operator) {
		return null;
	}
	const parts = operator.split("/");
	return parts[parts.length - 1];
};

type TInitialBalanceRecord = {
	id: string;
	operator: string | null;
	amount: number;
};

type TApiResponse = {
	member: TInitialBalanceRecord[];
};

export default useInitialBalancePage;
