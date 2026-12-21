"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import type { TOperator } from "@/types/operator";

const useOperatorTable = ({ operators }: TUseOperatorTableProps) => {
	const queryClient = useQueryClient();
	const { getToken } = useAuth();
	const tOperators = useTranslations("operators");
	const tCommon = useTranslations("common");

	const [deleteTarget, setDeleteTarget] = useState<TOperator | null>(null);
	const [deleteError, setDeleteError] = useState<string | null>(null);

	const { isPending: isDeleting, mutate } = useMutation({
		mutationFn: async (id: string) => {
			const token = await getToken();
			return api.delete(`/api/operators/${id}`, token ?? undefined);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["operators"] });
			setDeleteTarget(null);
			setDeleteError(null);
		},
		onError: (err) => {
			setDeleteError(err instanceof Error ? err.message : tCommon("error"));
		},
	});

	const columns = {
		actions: "",
		code: tOperators("columns.code"),
		name: tOperators("columns.name"),
	};

	const deleteModal = {
		error: deleteError,
		isDeleting,
		isOpen: deleteTarget !== null,
		message: tOperators("delete.message"),
		title: tOperators("delete.title"),
	};

	const editLabel = tCommon("edit");
	const emptyLabel = tCommon("noData");

	const editUrl = (id: string) => `/settings/operators/${id}`;

	const handleDeleteClick = (op: TOperator) => {
		setDeleteError(null);
		setDeleteTarget(op);
	};

	const handleDeleteClose = () => {
		setDeleteTarget(null);
		setDeleteError(null);
	};

	const handleDeleteConfirm = () => {
		if (!deleteTarget) {
			return;
		}

		mutate(deleteTarget.id);
	};

	return {
		columns,
		deleteModal,
		editLabel,
		emptyLabel,
		operators,
		editUrl,
		handleDeleteClick,
		handleDeleteClose,
		handleDeleteConfirm,
	};
};

type TUseOperatorTableProps = {
	operators: TOperator[];
};

export default useOperatorTable;
