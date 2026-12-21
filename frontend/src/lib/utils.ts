import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const navIconCls = (active?: boolean) =>
	`flex items-center justify-center w-9 h-9 rounded-md transition-colors cursor-pointer ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground hover:bg-accent"}`;

export const formatAmount = (value: number | undefined, locale: string = "fr-FR"): string => {
    if (value === undefined || isNaN(value)) {
        return "";
    }

    return value.toLocaleString(locale, { maximumFractionDigits: 0, minimumFractionDigits: 0 });
};
