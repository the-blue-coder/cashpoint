import { APP_NAME } from "@/constants/app";

const useLogo = ({ size = "md" }: TUseLogoArgs) => {
	const gap = GAP[size];
	const iconSize = ICON_SIZE[size];
	const markSize = MARK_SIZE[size];
	const radius = RADIUS[size];
	const textSize = TEXT_SIZE[size];
	const wordmark = APP_NAME;

	return { gap, iconSize, markSize, radius, textSize, wordmark };
};

const GAP = {
	sm: "gap-2",
	md: "gap-2.5",
	lg: "gap-3",
} as const;

const ICON_SIZE = {
	sm: 14,
	md: 18,
	lg: 26,
} as const;

const MARK_SIZE = {
	sm: "h-6 w-6",
	md: "h-8 w-8",
	lg: "h-12 w-12",
} as const;

const RADIUS = {
	sm: "rounded-md",
	md: "rounded-lg",
	lg: "rounded-xl",
} as const;

const TEXT_SIZE = {
	sm: "text-sm",
	md: "text-base",
	lg: "text-2xl",
} as const;

type TUseLogoArgs = {
	size?: "sm" | "md" | "lg";
};

export default useLogo;
