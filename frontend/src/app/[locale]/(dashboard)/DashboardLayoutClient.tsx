"use client";

import { ChevronLeft, ChevronRight, LogOut, Settings2 } from "lucide-react";
import { Link } from "@/lib/i18n";
import Logo from "@/components/brand/Logo";
import NavIcon from "./components/NavIcon";
import useDashboardLayout from "./hooks/useDashboardLayout";

const DashboardLayoutClient: React.FC<TDashboardLayoutClientProps> = ({ initialCollapsed, children }) => {
	const {
		collapseLabel,
		expandLabel,
		isSidebarCollapsed,
		navItems,
		settingsHref,
		settingsLabel,
		showExpanded,
		signOutLabel,
		handleSignOut,
		isNavActive,
		toggleSidebar,
	} = useDashboardLayout(initialCollapsed);

	return (
		<div className="flex min-h-screen bg-background">
			<aside
				className={`shrink-0 flex flex-col border-r bg-background fixed top-0 left-0 h-full z-50 transition-[width] duration-200 overflow-hidden ${isSidebarCollapsed ? "w-14" : "w-60"}`}
			>
				{/* Header */}
				{!showExpanded ? (
					<div className="shrink-0 flex flex-col items-center py-3 border-b">
						<button onClick={toggleSidebar} className="flex items-center justify-center w-9 h-9 cursor-pointer">
							<Logo size="sm" showWordmark={false} />
						</button>
					</div>
				) : (
					<div className="h-16 shrink-0 border-b flex items-center px-4">
						<Link href="/dashboard" className="flex-1 min-w-0 cursor-pointer">
							<Logo size="sm" />
						</Link>
						<button
							onClick={toggleSidebar}
							title={collapseLabel}
							className="flex items-center justify-center w-7 h-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer transition-colors shrink-0 ml-auto"
						>
							<ChevronLeft size={15} />
						</button>
					</div>
				)}

				{/* Nav — expanded */}
				{showExpanded ? (
					<nav className="flex-1 overflow-y-auto p-3 space-y-1">
						{navItems.map(({ href, label, icon: Icon }) => (
							<Link
								key={href}
								href={href}
								className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors cursor-pointer ${
									isNavActive(href)
										? "bg-accent text-accent-foreground font-medium"
										: "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
								}`}
							>
								<Icon size={16} />
								<span className="truncate">{label}</span>
							</Link>
						))}
					</nav>
				) : (
					<div className="flex-1 flex flex-col items-center py-3">
						<NavIcon icon={<ChevronRight size={15} />} label={expandLabel} onClick={toggleSidebar} />
					</div>
				)}

				{/* Bottom */}
				<div className={`border-t py-3 gap-1 ${!showExpanded ? "flex flex-col items-center" : "flex flex-col px-3"}`}>
					{!showExpanded ? (
						<>
							<NavIcon icon={<Settings2 size={18} />} label={settingsLabel} href={settingsHref} active={isNavActive(settingsHref)} />
							<NavIcon icon={<LogOut size={18} />} label={signOutLabel} onClick={handleSignOut} />
						</>
					) : (
						<>
							<Link
								href={settingsHref}
								className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors cursor-pointer ${
									isNavActive(settingsHref)
										? "bg-accent text-accent-foreground font-medium"
										: "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
								}`}
							>
								<Settings2 size={16} />
								<span className="truncate">{settingsLabel}</span>
							</Link>
							<button
								onClick={handleSignOut}
								className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer w-full"
							>
								<LogOut size={16} />
								<span className="truncate">{signOutLabel}</span>
							</button>
						</>
					)}
				</div>
			</aside>

			<main className={`flex-1 min-h-screen transition-[margin] duration-200 p-6 ${isSidebarCollapsed ? "ml-14" : "ml-60"}`}>{children}</main>
		</div>
	);
};

type TDashboardLayoutClientProps = {
	initialCollapsed: boolean;
	children: React.ReactNode;
};

export default DashboardLayoutClient;
