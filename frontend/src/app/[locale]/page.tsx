import { auth } from "@clerk/nextjs/server";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/lib/i18n";
import Logo from "@/components/brand/Logo";
import LocaleToggle from "@/components/layout/LocaleToggle";
import { Button } from "@/components/ui/button";

const RootPage: React.FC<TRootPageProps> = async ({ params }) => {
	const { locale } = await params;
	const { userId } = await auth();

	if (userId) {
		redirect({ href: "/dashboard", locale });
	}

	const t = await getTranslations("landing");

	const features = [
		{ description: t("features.items.one.description"), key: "one", title: t("features.items.one.title") },
		{ description: t("features.items.two.description"), key: "two", title: t("features.items.two.title") },
		{ description: t("features.items.three.description"), key: "three", title: t("features.items.three.title") },
	];

	return (
		<div className="flex flex-col min-h-screen">
			<header className="border-b">
				<div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
					<Logo size="md" />
					<div className="flex items-center gap-3">
						<LocaleToggle />
						<Link href="/login">
							<Button variant="ghost" size="sm" className="cursor-pointer">
								{t("nav.signIn")}
							</Button>
						</Link>
						<Link href="/register">
							<Button size="sm" className="cursor-pointer">
								{t("nav.getStarted")}
							</Button>
						</Link>
					</div>
				</div>
			</header>

			<section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 gap-6">
				<Logo size="lg" showWordmark={false} className="scale-150" />
				<h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl">{t("hero.title")}</h1>
				<p className="text-muted-foreground text-lg max-w-xl">{t("hero.description")}</p>
				<div className="flex gap-3">
					<Link href="/register">
						<Button size="lg" className="cursor-pointer">
							{t("hero.ctaPrimary")}
						</Button>
					</Link>
					<Link href="/login">
						<Button size="lg" variant="outline" className="cursor-pointer">
							{t("hero.ctaSecondary")}
						</Button>
					</Link>
				</div>
			</section>

			<section className="border-t py-20 px-4">
				<div className="max-w-5xl mx-auto">
					<h2 className="text-2xl font-semibold text-center mb-12">{t("features.title")}</h2>
					<div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
						{features.map((feature) => (
							<div key={feature.key} className="rounded-lg border bg-card p-6 space-y-2">
								<h3 className="font-medium">{feature.title}</h3>
								<p className="text-sm text-muted-foreground">{feature.description}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<footer className="border-t py-6 text-center text-sm text-muted-foreground">
				© {new Date().getFullYear()} Cashpoint. {t("footer.rights")}
			</footer>
		</div>
	);
};

type TRootPageProps = {
	params: Promise<{ locale: string }>;
};

export default RootPage;
