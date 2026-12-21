import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import api from "@/lib/api";
import { useBalances } from "./useBalances";
import type { TInitialBalance } from "@/types/operator";
import type { TTransaction } from "@/types/transaction";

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

describe("useBalances", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it("has correct initial state with isLoading true", () => {
		(api.get as jest.Mock).mockReturnValue(new Promise(() => {}));

		const { result } = renderHook(() => useBalances(), { wrapper: createWrapper() });

		expect(result.current.cash).toBe(0);
		expect(result.current.operators).toEqual({});
		expect(result.current.isLoading).toBe(true);
	});

	it("computes cash balance correctly with all 5 transaction types", async () => {
		const initialBalances: TInitialBalance[] = [
			{ operator: null, amount: 100000 }, // Initial cash
		];

		const transactions: TTransaction[] = [
			{ id: "1", type: "DEPOSIT", amount: 50000, createdAt: "2026-05-06T10:00:00Z", operator: { id: "op1", code: "ORANGE", name: "Orange Money" }, commission: null, note: null },
			{ id: "2", type: "WITHDRAWAL", amount: 30000, createdAt: "2026-05-06T11:00:00Z", operator: { id: "op1", code: "ORANGE", name: "Orange Money" }, commission: 500, note: null },
			{ id: "3", type: "TRANSFER", amount: 20000, createdAt: "2026-05-06T12:00:00Z", operator: { id: "op1", code: "ORANGE", name: "Orange Money" }, commission: 200, note: null },
			{ id: "4", type: "PROVISIONING", amount: 25000, createdAt: "2026-05-06T13:00:00Z", operator: null, commission: null, note: null },
			{ id: "5", type: "PERSONAL_WITHDRAWAL", amount: 15000, createdAt: "2026-05-06T14:00:00Z", operator: null, commission: null, note: null },
		];

		(api.get as jest.Mock).mockImplementation((url: string) => {
			if (url.includes("initial-balances")) {
				return Promise.resolve({ member: initialBalances });
			}
			if (url.includes("transactions")) {
				return Promise.resolve({ member: transactions });
			}
			return Promise.resolve({ member: [] });
		});

		const { result } = renderHook(() => useBalances(), { wrapper: createWrapper() });

		await waitFor(() => {
			expect(result.current.isLoading).toBe(false);
		});

		// Cash = 100000 + 50000 - 30000 + 20000 + 25000 - 15000 = 150000
		expect(result.current.cash).toBe(150000);
	});

	it("computes operator balance correctly with WITHDRAWAL (amount + commission), DEPOSIT, TRANSFER (amount - commission)", async () => {
		const operatorId = "op-orange";
		const initialBalances: TInitialBalance[] = [
			{ operator: operatorId, amount: 200000 }, // Initial operator balance
		];

		const transactions: TTransaction[] = [
			{ id: "1", type: "WITHDRAWAL", amount: 80000, createdAt: "2026-05-06T10:00:00Z", operator: { id: operatorId, code: "ORANGE", name: "Orange Money" }, commission: 2000, note: null },
			{ id: "2", type: "DEPOSIT", amount: 50000, createdAt: "2026-05-06T11:00:00Z", operator: { id: operatorId, code: "ORANGE", name: "Orange Money" }, commission: null, note: null },
			{ id: "3", type: "TRANSFER", amount: 30000, createdAt: "2026-05-06T12:00:00Z", operator: { id: operatorId, code: "ORANGE", name: "Orange Money" }, commission: 600, note: null },
		];

		(api.get as jest.Mock).mockImplementation((url: string) => {
			if (url.includes("initial-balances")) {
				return Promise.resolve({ member: initialBalances });
			}
			if (url.includes("transactions")) {
				return Promise.resolve({ member: transactions });
			}
			return Promise.resolve({ member: [] });
		});

		const { result } = renderHook(() => useBalances(), { wrapper: createWrapper() });

		await waitFor(() => {
			expect(result.current.isLoading).toBe(false);
		});

		// Operator balance = 200000 + (80000 + 2000) - 50000 - (30000 - 600) = 202600
		expect(result.current.operators[operatorId]).toBe(202600);
	});

	it("defaults operator balance to 0 when no initial balance is set", async () => {
		const operatorId = "op-mvola";
		const initialBalances: TInitialBalance[] = []; // No initial balance for this operator

		const transactions: TTransaction[] = [
			{ id: "1", type: "WITHDRAWAL", amount: 50000, createdAt: "2026-05-06T10:00:00Z", operator: { id: operatorId, code: "MVOLA", name: "Mvola" }, commission: 1000, note: null },
			{ id: "2", type: "DEPOSIT", amount: 20000, createdAt: "2026-05-06T11:00:00Z", operator: { id: operatorId, code: "MVOLA", name: "Mvola" }, commission: null, note: null },
		];

		(api.get as jest.Mock).mockImplementation((url: string) => {
			if (url.includes("initial-balances")) {
				return Promise.resolve({ member: initialBalances });
			}
			if (url.includes("transactions")) {
				return Promise.resolve({ member: transactions });
			}
			return Promise.resolve({ member: [] });
		});

		const { result } = renderHook(() => useBalances(), { wrapper: createWrapper() });

		await waitFor(() => {
			expect(result.current.isLoading).toBe(false);
		});

		// Operator balance = 0 + (50000 + 1000) - 20000 = 31000
		expect(result.current.operators[operatorId]).toBe(31000);
	});

	it("returns 0 for all balances when there are no transactions", async () => {
		const initialBalances: TInitialBalance[] = [
			{ operator: null, amount: 100000 }, // Has initial balance
		];

		const transactions: TTransaction[] = []; // No transactions

		(api.get as jest.Mock).mockImplementation((url: string) => {
			if (url.includes("initial-balances")) {
				return Promise.resolve({ member: initialBalances });
			}
			if (url.includes("transactions")) {
				return Promise.resolve({ member: transactions });
			}
			return Promise.resolve({ member: [] });
		});

		const { result } = renderHook(() => useBalances(), { wrapper: createWrapper() });

		await waitFor(() => {
			expect(result.current.isLoading).toBe(false);
		});

		// Cash should equal the initial balance since there are no transactions
		expect(result.current.cash).toBe(100000);
		// Operators should be empty since there are no transactions
		expect(result.current.operators).toEqual({});
	});

	it("sets isLoading to false after both queries complete", async () => {
		(api.get as jest.Mock).mockImplementation((url: string) => {
			if (url.includes("initial-balances")) {
				return Promise.resolve([]);
			}
			if (url.includes("transactions")) {
				return Promise.resolve({ member: [] });
			}
			return Promise.resolve({ member: [] });
		});

		const { result } = renderHook(() => useBalances(), { wrapper: createWrapper() });

		expect(result.current.isLoading).toBe(true);

		await waitFor(() => {
			expect(result.current.isLoading).toBe(false);
		});
	});
});
