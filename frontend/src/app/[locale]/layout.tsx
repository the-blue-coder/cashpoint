import type { Metadata } from "next";
import Script from "next/script";
import "../globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import { ClerkProvider } from "@clerk/nextjs";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/lib/i18n";
import { APP_NAME } from "@/constants/app";

export const metadata: Metadata = {
	title: { default: APP_NAME, template: `%s - ${APP_NAME}` },
	description: "Mobile-money cashpoint management for Madagascar - Orange Money, Mvola, Airtel Money. Built for cashpoint managers (gérants).",
	robots: {
		index: true,
		follow: true,
	},
};

const RootLayout = async ({ children, params }: TRootLayoutProps) => {
	const { locale } = await params;

	if (!(routing.locales as readonly string[]).includes(locale)) {
		notFound();
	}

	const messages = await getMessages();

	return (
		<ClerkProvider>
			<html lang={locale} className="h-full antialiased">
				<head>
					<Script
						id="theme-init"
						strategy="beforeInteractive"
						dangerouslySetInnerHTML={{
							__html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`,
						}}
					/>
				</head>
				<body className="min-h-full flex flex-col">
					<NextIntlClientProvider locale={locale} messages={messages}>
						<QueryProvider>{children}</QueryProvider>
					</NextIntlClientProvider>
				</body>
			</html>
		</ClerkProvider>
	);
};

type TRootLayoutProps = {
	children: React.ReactNode;
	params: Promise<{ locale: string }>;
};

export default RootLayout;
