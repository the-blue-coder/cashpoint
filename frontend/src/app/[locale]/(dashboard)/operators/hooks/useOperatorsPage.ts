"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@/lib/i18n";
import { useAuth } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import api from "@/lib/api";
import type { TOperator } from "@/types/operator";

const useOperatorsPage = () => {
	const { getToken, isSignedIn } = useAuth();
	const router = useRouter();
	const t = useTranslations("operators");

	const { data, error, isFetching, isLoading } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["operators"],
		queryFn: async () => {
			const token = await getToken();
			return api.get<{ member: TOperator[] }>("/api/operators?pagination=false", token ?? undefined);
		},
	});

	const operators = data?.member ?? [];
	const newOperatorLabel = t("newOperator");
	const title = t("title");

	const handleNewOperator = () => {
		router.push("/settings/operators/new");
	};

	return {
		error: error?.message ?? null,
		isFetching: isFetching && !isLoading,
		isLoading,
		newOperatorLabel,
		operators,
		title,
		handleNewOperator,
	};
};

export default useOperatorsPage;
