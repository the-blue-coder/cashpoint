"use client";

import { useAuth as useClerkAuth, useUser as useClerkUser } from "@clerk/nextjs";

export const useAuth = () => {
	const { isLoaded, isSignedIn, getToken } = useClerkAuth();

	return { getToken, isLoaded, isSignedIn };
};

export const useUser = () => {
	const { user } = useClerkUser();

	return { user };
};
