"use client";

import { Link } from "@/lib/i18n";
import useOperatorTable from "./hooks/useOperatorTable";
import DeleteModal from "@/components/ui/DeleteModal";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import type { TOperator } from "@/types/operator";

const OperatorTable: React.FC<TOperatorTableProps> = ({ isFetching, operators }) => {
	const { columns, deleteModal, editLabel, emptyLabel, editUrl, handleDeleteClick, handleDeleteClose, handleDeleteConfirm } = useOperatorTable({
		operators,
	});

	if (operators.length === 0) {
		return <p className="py-10 text-center text-sm text-muted-foreground">{emptyLabel}</p>;
	}

	return (
		<>
			<div className={`rounded-lg border bg-card overflow-hidden transition-opacity ${isFetching ? "opacity-40 pointer-events-none" : ""}`}>
				<table className="w-full text-sm">
					<thead>
						<tr className="border-b bg-muted/50">
							<th className="px-4 py-3 text-left font-medium text-muted-foreground">{columns.name}</th>
							<th className="px-4 py-3 text-left font-medium text-muted-foreground">{columns.code}</th>
							<th className="px-4 py-3" />
						</tr>
					</thead>
					<tbody>
						{operators.map((op) => (
							<tr key={op.id} className="border-b last:border-0">
								<td className="px-4 py-3 font-medium">{op.name}</td>
								<td className="px-4 py-3 text-muted-foreground">{op.code}</td>
								<td className="px-4 py-3">
									<div className="flex items-center justify-end gap-1">
										<Link href={editUrl(op.id)} aria-label={editLabel}>
											<Button variant="ghost" size="icon" className="h-7 w-7 cursor-pointer">
												<Pencil size={14} />
											</Button>
										</Link>
										<Button
											variant="ghost"
											size="icon"
											className="h-7 w-7 text-destructive hover:text-destructive cursor-pointer"
											onClick={() => handleDeleteClick(op)}
											aria-label={deleteModal.title}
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

type TOperatorTableProps = {
	isFetching: boolean;
	operators: TOperator[];
};

export default OperatorTable;
