"use client";

import { useRouter } from "@/lib/i18n";
import useTransactionTable from "./hooks/useTransactionTable";
import DeleteModal from "@/components/ui/DeleteModal";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import type { TTransaction } from "@/types/transaction";

const TransactionTable: React.FC<TTransactionTableProps> = ({ transactions }) => {
	const router = useRouter();
	const {
		columns,
		deleteModal,
		editLabel,
		emptyLabel,
		editUrl,
		formatAmount,
		formatCommission,
		formatDate,
		handleDeleteClick,
		handleDeleteClose,
		handleDeleteConfirm,
		typeLabel,
	} = useTransactionTable({ transactions });

	if (transactions.length === 0) {
		return <p className="py-10 text-center text-sm text-muted-foreground">{emptyLabel}</p>;
	}

	return (
		<>
			<div className="rounded-lg border bg-card overflow-hidden">
				<table className="w-full text-sm">
					<thead>
						<tr className="border-b bg-muted/50">
							<th className="px-4 py-3 text-left font-medium text-muted-foreground">{columns.date}</th>
							<th className="px-4 py-3 text-center font-medium text-muted-foreground">{columns.type}</th>
							<th className="px-4 py-3 text-center font-medium text-muted-foreground">{columns.operator}</th>
							<th className="px-4 py-3 text-center font-medium text-muted-foreground">{columns.amount}</th>
							<th className="px-4 py-3 text-center font-medium text-muted-foreground">{columns.commission}</th>
							<th className="px-4 py-3 text-left font-medium text-muted-foreground w-62.5">{columns.note}</th>
							<th className="px-4 py-3" />
						</tr>
					</thead>
					<tbody>
						{transactions.map((tx) => (
							<tr key={tx.id} className="border-b last:border-0">
								<td className="px-4 py-3 text-muted-foreground">{formatDate(tx.createdAt)}</td>
								<td className="px-4 py-3 text-center">
									<span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${typeBadgeClass[tx.type]}`}>
										{typeLabel(tx.type)}
									</span>
								</td>
								<td className="px-4 py-3 text-center">{tx.operator?.name ?? "-"}</td>
								<td className="px-4 py-3 text-center font-medium">{formatAmount(tx.amount)}</td>
								<td className="px-4 py-3 text-center text-muted-foreground">{formatCommission(tx.commission)}</td>
								<td className="px-4 py-3 text-muted-foreground">{tx.note ?? "-"}</td>
								<td className="px-4 py-3">
									<div className="flex items-center justify-end gap-1">
										<Button
											variant="ghost"
											size="icon"
											className="h-7 w-7 cursor-pointer"
											onClick={() => router.push(editUrl(tx.id))}
											aria-label={editLabel}
										>
											<Pencil size={14} />
										</Button>
										<Button
											variant="ghost"
											size="icon"
											className="h-7 w-7 text-destructive hover:text-destructive cursor-pointer"
											onClick={() => handleDeleteClick(tx)}
											aria-label={columns.note}
										>
											<Trash2 size={14} />
										</Button>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<DeleteModal
				error={deleteModal.error}
				isDeleting={deleteModal.isDeleting}
				isOpen={deleteModal.isOpen}
				message={deleteModal.message}
				title={deleteModal.title}
				onClose={handleDeleteClose}
				onConfirm={handleDeleteConfirm}
			/>
		</>
	);
};

const typeBadgeClass: Record<string, string> = {
	DEPOSIT: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
	PERSONAL_WITHDRAWAL: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
	PROVISIONING: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
	TRANSFER: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
	WITHDRAWAL: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

type TTransactionTableProps = {
	transactions: TTransaction[];
};

export default TransactionTable;
