import { cookies } from "next/headers";
import DashboardLayoutClient from "./DashboardLayoutClient";

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
	const jar = await cookies();
	const initialCollapsed = jar.get("sidebar-collapsed")?.value === "1";

	return <DashboardLayoutClient initialCollapsed={initialCollapsed}>{children}</DashboardLayoutClient>;
};

export default DashboardLayout;
