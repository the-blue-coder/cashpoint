"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import moment from "moment";
import api from "@/lib/api";
import { formatAmount as formatAmountUtil } from "@/lib/utils";
import type { TTransaction, TTransactionType } from "@/types/transaction";

const useTransactionTable = ({ transactions }: TUseTransactionTableProps) => {
	const queryClient = useQueryClient();
	const { getToken } = useAuth();
	const tTransactions = useTranslations("transactions");
	const tCommon = useTranslations("common");

	const [deleteTarget, setDeleteTarget] = useState<TTransaction | null>(null);
	const [deleteError, setDeleteError] = useState<string | null>(null);

	const { isPending: isDeleting, mutate } = useMutation({
		mutationFn: async (id: string) => {
			const token = await getToken();
			return api.delete(`/api/transactions/${id}`, token ?? undefined);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["transactions"] });
			setDeleteTarget(null);
			setDeleteError(null);
		},
		onError: (err) => {
			setDeleteError(err instanceof Error ? err.message : tCommon("error"));
		},
	});

	const columns = {
		amount: tTransactions("columns.amount"),
		commission: tTransactions("columns.commission"),
		date: tTransactions("columns.date"),
		note: tTransactions("columns.note"),
		operator: tTransactions("columns.operator"),
		type: tTransactions("columns.type"),
	};

	const deleteModal = {
		error: deleteError,
		isDeleting,
		isOpen: deleteTarget !== null,
		message: tTransactions("delete.message"),
		title: tTransactions("delete.title"),
	};

	const editLabel = tCommon("edit");
	const emptyLabel = tCommon("noData");

	const editUrl = (id: string) => `/transactions/${id}`;
	const formatDate = (iso: string) => moment(iso).format("DD/MM/YYYY HH:mm");
	const formatAmount = (amount: number) => `${formatAmountUtil(amount)} Ar`;
	const formatCommission = (commission: number | null | undefined) => (commission ? `${formatAmountUtil(commission)} Ar` : "-");
	const typeLabel = (type: TTransactionType) => tTransactions(`types.${typeLabelKey[type]}`);

	const handleDeleteClick = (tx: TTransaction) => {
		setDeleteError(null);
		setDeleteTarget(tx);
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
		transactions,
		editUrl,
		formatAmount,
		formatCommission,
		formatDate,
		handleDeleteClick,
		handleDeleteClose,
		handleDeleteConfirm,
		typeLabel,
	};
};

const typeLabelKey: Record<TTransactionType, "deposit" | "personalWithdrawal" | "provisioning" | "transfer" | "withdrawal"> = {
	DEPOSIT: "deposit",
	PERSONAL_WITHDRAWAL: "personalWithdrawal",
	PROVISIONING: "provisioning",
	TRANSFER: "transfer",
	WITHDRAWAL: "withdrawal",
};

type TUseTransactionTableProps = {
	transactions: TTransaction[];
};

export default useTransactionTable;
