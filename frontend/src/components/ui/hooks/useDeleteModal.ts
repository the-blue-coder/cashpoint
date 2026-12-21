"use client";

import { useTranslations } from "next-intl";

const useDeleteModal = ({ isDeleting }: TUseDeleteModalParams) => {
	const tCommon = useTranslations("common");

	return {
		cancelLabel: tCommon("cancel"),
		confirmLabel: tCommon("delete"),
		footerClass: isDeleting ? "cursor-not-allowed" : "",
	};
};

type TUseDeleteModalParams = {
	isDeleting: boolean;
};

export default useDeleteModal;
