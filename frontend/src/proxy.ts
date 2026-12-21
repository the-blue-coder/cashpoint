import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./lib/i18n";
import { NextRequest, NextResponse } from "next/server";

const intlMiddleware = createIntlMiddleware(routing);

const isProtectedRoute = createRouteMatcher([
	"/(en|fr)/(dashboard|transactions|operators|profile|settings)(.*)",
]);

const isAuthRoute = createRouteMatcher([
	"/(en|fr)/(login|register)(.*)",
]);

export const proxy = clerkMiddleware(async (auth, req: NextRequest) => {
	const { userId } = await auth();
	const { pathname } = req.nextUrl;

	if (isProtectedRoute(req) && !userId) {
		const locale = pathname.split("/")[1] || routing.defaultLocale;
		return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
	}

	if (isAuthRoute(req) && userId) {
		const locale = pathname.split("/")[1] || routing.defaultLocale;
		return NextResponse.redirect(new URL(`/${locale}/dashboard`, req.url));
	}

	const intlResponse = intlMiddleware(req);

	// Redirects (e.g. / → /en): pass through directly
	if (intlResponse.status !== 200) {
		return intlResponse;
	}

	// 200: copy intl headers into a fresh mutable NextResponse so Clerk can
	// append its own auth headers without hitting the undici immutable guard
	const response = NextResponse.next();
	intlResponse.headers.forEach((value, key) => {
		response.headers.set(key, value);
	});
	return response;
});

export const config = {
	matcher: [
		"/((?!_next|api|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
	],
};
