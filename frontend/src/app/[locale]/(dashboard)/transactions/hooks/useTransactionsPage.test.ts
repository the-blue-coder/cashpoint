import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import api from "@/lib/api";
import useTransactionsPage from "./useTransactionsPage";

const mockPush = jest.fn();

jest.mock("@/lib/api", () => ({
	__esModule: true,
	default: {
		get: jest.fn(),
	},
}));

jest.mock("@clerk/nextjs", () => ({
	useAuth: () => ({
		getToken: async () => "test-token",
		isLoaded: true,
		isSignedIn: true,
	}),
}));

jest.mock("@/lib/i18n", () => ({
	useRouter: () => ({ push: mockPush, replace: jest.fn(), refresh: jest.fn() }),
	usePathname: () => "/transactions",
	Link: ({ children }: { children: ReactNode }) => children,
	redirect: jest.fn(),
	locales: ["en", "fr"],
	defaultLocale: "fr",
	routing: { locales: ["en", "fr"], defaultLocale: "fr" },
}));

jest.mock("next-intl", () => ({
	useTranslations: () => (key: string) => key,
}));

const createWrapper = () => {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
				gcTime: 0,
			},
		},
	});
	return ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client: queryClient }, children);
};

describe("useTransactionsPage", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it("has correct initial state with empty filters and loading true", () => {
		(api.get as jest.Mock).mockReturnValue(new Promise(() => {}));

		const { result } = renderHook(() => useTransactionsPage(), { wrapper: createWrapper() });

		expect(result.current.filters).toEqual({});
		expect(result.current.isLoading).toBe(true);
		expect(result.current.transactions).toEqual([]);
		expect(result.current.error).toBeNull();
	});

	it("updates query params correctly after setFilter", async () => {
		(api.get as jest.Mock).mockResolvedValue({ member: [] });

		const { result } = renderHook(() => useTransactionsPage(), { wrapper: createWrapper() });

		await waitFor(() => {
			expect(result.current.isLoading).toBe(false);
		});

		act(() => {
			result.current.setFilter("type", "WITHDRAWAL");
		});

		expect(result.current.filters).toEqual({ type: "WITHDRAWAL" });

		await waitFor(() => {
			expect(api.get).toHaveBeenCalledWith("/api/transactions?order%5BcreatedAt%5D=desc&type=WITHDRAWAL", "test-token");
		});

		act(() => {
			result.current.setFilter("operator", "orange-uuid");
		});

		await waitFor(() => {
			expect(api.get).toHaveBeenCalledWith("/api/transactions?order%5BcreatedAt%5D=desc&type=WITHDRAWAL&operator=orange-uuid", "test-token");
		});
	});

	it("returns transactions and stops loading on API success", async () => {
		const transactions = [
			{
				id: "tx-1",
				amount: 50000,
				createdAt: "2026-05-06T10:00:00Z",
				note: null,
				operator: { id: "op-1", code: "ORANGE", name: "Orange Money" },
				type: "WITHDRAWAL",
			},
		];
		(api.get as jest.Mock).mockImplementation((url: string) => {
			if (url.startsWith("/api/transactions")) {
				return Promise.resolve({ member: transactions });
			}
			return Promise.resolve({ member: [] });
		});

		const { result } = renderHook(() => useTransactionsPage(), { wrapper: createWrapper() });

		await waitFor(() => {
			expect(result.current.isLoading).toBe(false);
		});

		expect(result.current.transactions).toEqual(transactions);
		expect(result.current.error).toBeNull();
	});

	it("sets error state on API error", async () => {
		(api.get as jest.Mock).mockImplementation((url: string) => {
			if (url.startsWith("/api/transactions")) {
				return Promise.reject(new Error("Network failure"));
			}
			return Promise.resolve({ member: [] });
		});

		const { result } = renderHook(() => useTransactionsPage(), { wrapper: createWrapper() });

		await waitFor(() => {
			expect(result.current.error).toBe("Network failure");
		});

		expect(result.current.isLoading).toBe(false);
		expect(result.current.transactions).toEqual([]);
	});
});
