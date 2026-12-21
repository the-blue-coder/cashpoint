"use client";

import { useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@/lib/i18n";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import { operatorSchema, type TOperatorFormData } from "@/schemas/operator";
import type { TOperator } from "@/types/operator";

const useOperatorForm = ({ operatorId }: TUseOperatorFormParams) => {
	const { getToken, isSignedIn } = useAuth();
	const router = useRouter();
	const t = useTranslations("operators.form");
	const queryClient = useQueryClient();

	const isEdit = !!operatorId;

	const [isNavigating, setIsNavigating] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const isPopulated = useRef(false);

	const {
		formState: { errors, isSubmitting },
		handleSubmit,
		register,
		reset,
	} = useForm<TOperatorFormData>({
		defaultValues: {
			code: "",
			name: "",
		},
		resolver: zodResolver(operatorSchema),
	});

	const { data: operator, isLoading: isLoadingOperator } = useQuery({
		enabled: !!isSignedIn && isEdit,
		queryKey: ["operator", operatorId],
		queryFn: async () => {
			const token = await getToken();
			return api.get<TOperator>(`/api/operators/${operatorId}`, token ?? undefined);
		},
	});

	const populateForm = useCallback(
		(data: TOperator) => {
			if (isPopulated.current) {
				return;
			}
			isPopulated.current = true;
			reset({
				code: data.code,
				name: data.name,
			});
		},
		[reset]
	);

	const { mutateAsync } = useMutation({
		mutationFn: async (data: TOperatorFormData) => {
			const token = await getToken();
			if (isEdit) {
				return api.patch(`/api/operators/${operatorId}`, data, token ?? undefined);
			}
			return api.post("/api/operators", data, token ?? undefined);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["operators"] });
			if (isEdit && operatorId) {
				queryClient.removeQueries({ queryKey: ["operator", operatorId] });
			}
		},
	});

	const isDisabled = isSubmitting || isNavigating;

	const backToListLabel = t("backToList");
	const codeLabel = t("codeLabel");
	const codePlaceholder = t("codePlaceholder");
	const nameLabel = t("nameLabel");
	const namePlaceholder = t("namePlaceholder");
	const submitLabel = isEdit ? t("submitUpdate") : t("submitCreate");
	const titleLabel = isEdit ? t("editTitle") : t("newTitle");

	const handleBack = () => {
		router.push("/settings/operators");
	};

	const onSubmit = handleSubmit(async (data) => {
		setSubmitError(null);
		try {
			await mutateAsync(data);
			setIsNavigating(true);
			router.push("/settings/operators");
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : "An unexpected error occurred.");
		}
	});

	return {
		backToListLabel,
		codeLabel,
		codePlaceholder,
		errors,
		isDisabled,
		isEdit,
		isLoading: isEdit && isLoadingOperator,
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
	};
};

type TUseOperatorFormParams = {
	operatorId?: string;
};

export default useOperatorForm;
